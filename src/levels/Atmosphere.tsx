import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Builder, geometry, type Level, type P } from './builder'
import { height, rng } from '../terrain'
import { SKY_SUN_DIR } from '../materials'

type Options = { stage: number; level: Level; quality: number; jammed?: boolean }

const noise = `
float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx)*.1031);
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float valueNoise(vec2 p){
  vec2 a=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),
             mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.,1.)),u.x),u.y);
}
`
function Sky({ level }: Options) {
  const dome = useRef<T.Mesh>(null!)
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      low: { value: new T.Color(level.horizon) },
      high: { value: new T.Color(level.sky) },
      light: { value: new T.Color(level.sun) },
      overcast: { value: level.weather === 'storm' || level.weather === 'rain' ? 1 : 0 },
    }),
    [level],
  )
  useFrame(({ camera, clock }) => {
    dome.current.position.copy(camera.position)
    uniforms.t.value = clock.elapsedTime
  })
  return (
    <mesh ref={dome} frustumCulled={false} renderOrder={-100}>
      <sphereGeometry args={[90, 32, 20]} />
      <shaderMaterial
        side={T.BackSide}
        uniforms={uniforms}
        transparent={false}
        depthWrite={false}
        vertexShader={`varying vec3 vDir;
      void main(){
        vDir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=gl_Position.w;
      }`}
        fragmentShader={
          noise +
          `
      uniform float t,overcast;
      uniform vec3 low,high,light;
      varying vec3 vDir;
      void main(){
        vec3 d=normalize(vDir);
        float h=clamp(d.y,0.,1.);
        vec3 c=mix(low,high,smoothstep(-.05,.58,h));
        float s=max(dot(d,normalize(vec3(.38,.27,-1.))),0.);
        float halo=pow(s,16.)*.54 + pow(s,150.)*.6;
        c+=light*(halo+smoothstep(.9982,.9986,s)*1.25)*(1.-overcast);
        vec2 p=d.xz/(h+.09)*.86+vec2(t*.008,0.);
        float cloud=.63*valueNoise(p)+.26*valueNoise(p*2.72)+.11*valueNoise(p*6.1);
        vec3 cloudColor=mix(low,light,.28)*(1.2-.51*overcast);
        c=mix(c,cloudColor,smoothstep(.45,.72,cloud)*smoothstep(0.,.18,h)*.78);
        if(overcast>.5)c+=vec3(.16,.22,.34)*pow(max(0.,cos(t*.59)),260.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
        }
      />
    </mesh>
  )
}

function Water({ level, stage, quality }: Options) {
  const water = level.water!
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      c: { value: new T.Color(water.color) },
      foam: { value: new T.Color(water.foam) },
      haze: { value: new T.Color(level.horizon) },
      skyTop: { value: new T.Color(level.sky) },
      sunCol: { value: new T.Color(level.sun) },
      sunDir: { value: SKY_SUN_DIR },
      endFog: { value: level.fog },
      current: { value: stage === 4 ? 2.65 : 0.33 },
      scale: { value: stage === 0 ? 0.14 : stage === 4 ? 0.045 : 0.032 },
      enclosed: { value: level.enclosed ? 1 : 0 },
    }),
    [level, water, stage],
  )
  useFrame(({ clock }) => {
    uniforms.t.value = clock.elapsedTime
  })
  return (
    <mesh position={[0, water.y, -41]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[188, 196, quality > 0 ? 112 : 56, quality > 0 ? 112 : 56]} />
      <shaderMaterial
        uniforms={uniforms}
        side={T.DoubleSide}
        transparent
        opacity={0.91}
        vertexShader={`uniform float t,current,scale;
        varying vec3 vWorld;
        void main(){
          vec3 p=position;
          p.z+=scale*(sin(p.x*1.12-p.y*.84+t*1.4)+.66*cos(p.y*2.-t*1.7*current+p.x*.29));
          vec4 w=modelMatrix*vec4(p,1.);
          vWorld=w.xyz;
          gl_Position=projectionMatrix*viewMatrix*w;
        }`}
        fragmentShader={
          noise +
          `
        uniform float t,current,endFog,enclosed;
        uniform vec3 c,foam,haze,skyTop,sunCol,sunDir;
        varying vec3 vWorld;
        void main(){
          vec2 uv=vWorld.xz+vec2(0.,t*current);
          vec3 viewVec=normalize(cameraPosition-vWorld);

          // Layered ripple height field for coherent wave normals
          float a=valueNoise(uv*vec2(.52,1.65));
          float b=valueNoise(uv*vec2(1.72,5.3)+a+vec2(-t*.34,t*.2));
          float ax=valueNoise((uv+vec2(.14,0.))*vec2(.52,1.65));
          float az=valueNoise((uv+vec2(0.,.14))*vec2(.52,1.65));
          vec3 N=normalize(vec3((a-ax)*1.65,1.,(a-az)*1.65));

          // Fresnel sky reflection
          float ndotv=clamp(dot(N,viewVec),0.,1.);
          float fresnel=pow(1.-ndotv,3.4);
          vec3 reflDir=reflect(-viewVec,N);
          vec3 skyRefl=mix(haze,skyTop,clamp(reflDir.y*1.2,0.,1.));
          if(enclosed>.5) skyRefl=mix(haze,c*1.45,0.55);

          float wave=a*.62+b*.38;
          float crest=smoothstep(.74,.9,wave);
          vec3 baseCol=mix(c*(.58+.56*wave),skyRefl,fresnel*.68+.1);

          // Directional sun specular sparkle aligned with motivated key light
          vec3 H=normalize(viewVec+normalize(sunDir));
          float spec=pow(max(dot(N,H),0.),96.)*(1.-enclosed*.55);
          float softSpec=pow(max(dot(N,H),0.),14.)*.18*(1.-enclosed*.5);

          vec3 col=baseCol+sunCol*(spec*1.25+softSpec);
          col=mix(col,foam,crest*.78);

          float d=distance(cameraPosition,vWorld);
          col=mix(col,haze,smoothstep(10.,endFog,d));
          gl_FragColor=vec4(col,clamp(.78+fresnel*.2,0.,.97));
          #include <colorspace_fragment>
        }`
        }
      />
    </mesh>
  )
}

function VolumetricShafts({ level, stage, quality }: Options) {
  const group = useRef<T.Group>(null!)
  const shafts = useMemo(() => {
    const r = rng(1800 + stage * 37)
    const count = quality === 0 ? 0 : stage === 1 || stage === 6 || stage === 8 || stage === 11 ? 7 : 5
    return Array.from({ length: count }, (_, i) => ({
      x: (r() - 0.5) * 26 + (i % 2 ? 4 : -4),
      y: level.enclosed ? 9 : 13 + r() * 4,
      z: -10 - i * (92 / Math.max(1, count)) + (r() - 0.5) * 8,
      w: 5.5 + r() * 4.5,
      h: level.enclosed ? 22 : 30 + r() * 8,
      phase: r() * Math.PI * 2,
    }))
  }, [stage, level.enclosed, quality])

  const mat = useMemo(
    () =>
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: {
          uColor: { value: new T.Color(stage === 6 ? '#5cffe6' : stage === 11 ? '#7cecff' : level.sun) },
          uOpacity: {
            value: stage === 1 || stage === 8 ? 0.14 : stage === 6 || stage === 11 ? 0.13 : stage === 10 ? 0.08 : 0.1,
          },
          uTime: { value: 0 },
        },
        vertexShader: `varying vec2 vUv;
          void main(){
            vUv=uv;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader: `uniform vec3 uColor;
          uniform float uOpacity, uTime;
          varying vec2 vUv;
          void main(){
            float across = 1. - abs(vUv.x - .5) * 2.;
            across = pow(clamp(across, 0., 1.), 2.2);
            float along = smoothstep(0., .22, vUv.y) * smoothstep(1., .12, vUv.y);
            float shimmer = .84 + .16 * sin(uTime * .45 + vUv.y * 5.);
            gl_FragColor = vec4(uColor, across * along * uOpacity * shimmer);
            #include <colorspace_fragment>
          }`,
      }),
    [level.sun, stage],
  )

  useEffect(() => () => mat.dispose(), [mat])
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
  })

  if (!shafts.length || stage === 3) return null
  return (
    <group ref={group}>
      {shafts.map((s, i) => (
        <mesh
          key={i}
          position={[s.x, s.y, s.z]}
          rotation={[0.08, 0.25 + (i % 2) * 0.2, -0.34]}
          material={mat}
          renderOrder={4}
        >
          <planeGeometry args={[s.w, s.h]} />
        </mesh>
      ))}
    </group>
  )
}

function GroundMist({ level, stage, quality }: Options) {
  const show = stage === 1 || stage === 2 || stage === 3 || stage === 4 || stage === 5 || stage === 6 || stage === 8
  const mat = useMemo(
    () =>
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: new T.Color(level.horizon) },
          uTime: { value: 0 },
          uOpacity: { value: stage === 6 ? 0.16 : stage === 3 || stage === 8 ? 0.14 : 0.11 },
        },
        vertexShader: `varying vec3 vWorld;
          void main(){
            vec4 w=modelMatrix*vec4(position,1.);
            vWorld=w.xyz;
            gl_Position=projectionMatrix*viewMatrix*w;
          }`,
        fragmentShader:
          noise +
          `uniform vec3 uColor;
          uniform float uTime, uOpacity;
          varying vec3 vWorld;
          void main(){
            float n = valueNoise(vWorld.xz * .075 + vec2(uTime * .035, -uTime * .018));
            float n2 = valueNoise(vWorld.xz * .19 - vec2(uTime * .02, uTime * .025));
            float density = smoothstep(.32, .85, n * .65 + n2 * .35);
            float distFade = 1. - smoothstep(24., 65., length(vWorld.xz - cameraPosition.xz));
            float nearFade = smoothstep(3., 11., length(vWorld.xz - cameraPosition.xz));
            gl_FragColor = vec4(uColor, density * uOpacity * distFade * nearFade);
            #include <colorspace_fragment>
          }`,
      }),
    [level.horizon, stage],
  )
  useEffect(() => () => mat.dispose(), [mat])
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
  })
  if (!show || quality === 0) return null
  return (
    <mesh position={[0, stage === 6 ? 1.1 : 1.45, -45]} rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[96, 150]} />
    </mesh>
  )
}

function Falls({ pos, width, h, up = false }: { pos: P; width: number; h: number; up?: boolean }) {
  const uni = useMemo(() => ({ t: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uni.t.value = clock.elapsedTime * (up ? -1 : 1)
  })
  return (
    <mesh position={pos}>
      <planeGeometry args={[width, h]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uni}
        side={T.DoubleSide}
        vertexShader={`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={
          noise +
          `
        uniform float t;
        varying vec2 vUv;
        void main(){
          float n=valueNoise(vec2(vUv.x*12.,vUv.y*3.+t*1.2));
          float s=valueNoise(vec2(vUv.x*43.+n,vUv.y*8.+t*3.));
          float edge=smoothstep(0.,.15,min(vUv.x,1.-vUv.x)+n*.09-.066);
          vec3 c=mix(vec3(.075,.41,.53),vec3(.9,1.,1.),.61*n+.39*s);
          gl_FragColor=vec4(c,edge*(.58+.36*s));
          #include <colorspace_fragment>
        }`
        }
      />
    </mesh>
  )
}

function Weather({ level, quality }: Options) {
  const rain = level.weather === 'rain' || level.weather === 'storm'
  const windy = level.weather === 'wind'
  const mist = level.weather === 'mist'
  const count = (quality + 1) * (rain ? 560 : 135)
  const seed = useMemo(() => {
    const rand = rng(3281),
      p = new Float32Array(count * 3)
    for (let i = 0; i < p.length; i++) p[i] = rand()
    return p
  }, [count])
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      vRain: { value: rain ? 1 : 0 },
      speed: { value: rain ? 15 : windy ? 1.52 : mist ? -0.5 : -0.3 },
      tint: {
        value: new T.Color(
          rain
            ? '#b9ddec'
            : level.weather === 'spores'
              ? '#61fff6'
              : mist
                ? '#d5ffff'
                : level.weather === 'sparks'
                  ? '#ff934a'
                  : '#ffdf86',
        ),
      },
      wind: { value: windy ? 4.8 : rain ? 1.2 : 0.47 },
    }),
    [rain, windy, level, mist],
  )
  useFrame(({ clock }) => {
    uniforms.t.value = clock.elapsedTime
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[seed, 3]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={`
      uniform float t,vRain,speed,wind;
      varying float alpha;
      void main(){
        vec3 span=vec3(34.,15.,34.);
        vec3 loc=span*position+vec3(t*wind+sin(t*.73+position.y*31.)*(1.-vRain),-t*speed,0.);
        vec3 shift=mod(loc-cameraPosition+span*.5,span)-span*.5;
        vec4 p=viewMatrix*vec4(cameraPosition+shift,1.);
        alpha=(1.-smoothstep(9.,17.,length(shift)))*(.68+.32*sin(t*1.7+position.x*100.));
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((26.+vRain*130.)/max(.1,-p.z),1.5,25.);
      }`}
        fragmentShader={`
      uniform vec3 tint;
      uniform float vRain;
      varying float alpha;
      void main(){
        vec2 p=gl_PointCoord-.5;
        p.x=(p.x-p.y*vRain*.19)*(1.+vRain*14.);
        float d=1.-smoothstep(.04,.49,length(p));
        gl_FragColor=vec4(tint,d*alpha*(.78-vRain*.36));
        #include <colorspace_fragment>
      }`}
      />
    </points>
  )
}

function Wheels({ level, jammed }: Options) {
  const rotor = useRef<T.Group>(null!)
  const gears = useMemo(() => {
    const b = new Builder(11, 0, level)
    const bronze = '#b97936',
      trim = '#fac66a'
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12
      b.add('block', [Math.cos(a) * 4, Math.sin(a) * 4, 0], [0.82, 0.55, 0.82], bronze, [0, 0, a])
      if (j % 4 === 0) b.add('block', [0, 0, 0], [7.7, 0.38, 0.38], bronze, [0, 0, a])
    }
    for (const r of [1, 3.6, 3.95]) b.add('ring', [0, 0, 0], [r, r, 6], r === 3.95 ? trim : bronze)
    b.add('shaft', [0, 0, 0], [0.75, 3, 0.75], bronze, [Math.PI / 2, 0, 0])
    const base = new T.Group()
    for (const { shape, matrices, colors } of b.batches.values()) {
      const mat = new T.MeshStandardMaterial({ metalness: 0.42, roughness: 0.41 })
      const mesh = new T.InstancedMesh(geometry(shape), mat, matrices.length)
      matrices.forEach((m, i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, colors[i])
      })
      base.add(mesh)
    }
    const g = new T.Group()
    for (const [x, y, z] of [
      [-10, 5, -9],
      [9, 6, -14],
      [-8, 8, -28],
      [9, 7, -36],
      [-9, 7, -54],
      [9, 9, -78],
      [0, 8, -100],
    ]) {
      const clone = base.clone()
      clone.position.set(x, y, z)
      if (z === -100) clone.scale.setScalar(1.4)
      g.add(clone)
    }
    return g
  }, [level])
  useEffect(
    () => () => {
      gears.traverse((o) => {
        if (o instanceof T.InstancedMesh) {
          o.geometry.dispose()
          o.material.dispose()
          o.dispose()
        }
      })
    },
    [gears],
  )
  useFrame((_, dt) => {
    if (jammed) return
    gears.children.forEach((o, i) => {
      o.rotation.z += dt * (i % 2 ? 0.37 : -0.28)
    })
    rotor.current.rotation.x += dt * 1.41
  })
  return (
    <>
      <primitive object={gears} />
      <group ref={rotor} position={[0, height(11, 0, -14) - (jammed ? 2 : 1.13), -14]}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[1.37, 1.37, 44, 16]} />
          <meshStandardMaterial color="#513225" metalness={0.6} roughness={0.35} />
        </mesh>
        {Array.from({ length: 12 }, (_, j) => {
          const a = (j * Math.PI) / 6
          return (
            <mesh key={j} position={[0, 1.4 * Math.cos(a), 1.4 * Math.sin(a)]} rotation-x={a}>
              <boxGeometry args={[44, 0.42, 0.29]} />
              <meshStandardMaterial color="#b26224" emissive="#ff5418" emissiveIntensity={0.67} />
            </mesh>
          )
        })}
      </group>
    </>
  )
}

export function Atmosphere(props: Options) {
  const { level, stage } = props
  return (
    <>
      {!level.enclosed && <Sky {...props} />}
      {level.water && <Water {...props} />}
      <VolumetricShafts {...props} />
      <GroundMist {...props} />
      <Weather {...props} />
      {stage === 0 && (
        <>
          <Falls pos={[21, 10, -44]} width={7} h={21} up />
          <Falls pos={[12.6, 13, -65.8]} width={5} h={21} up />
        </>
      )}
      {stage === 4 && (
        <>
          <Falls pos={[-17, 10, -45]} width={7} h={21} up />
          <Falls pos={[14, 14, -76]} width={12} h={23} up />
        </>
      )}
      {stage === 6 && <Falls pos={[-10, 6, -53]} width={5} h={15} />}
      {stage === 11 && (
        <>
          <Wheels {...props} />
          <Falls pos={[-12, 8, -46]} width={5} h={22} />
          <Falls pos={[12, 8, -80]} width={7} h={22} />
        </>
      )}
    </>
  )
}
