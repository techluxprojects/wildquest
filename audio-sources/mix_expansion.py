"""Recreate the four extra region themes, seven story cues and two epilogue lines."""
from mix import read, render


def main():
    score = read("score-extra")
    for i in range(4):
        render("music-" + str(9 + i), score, i * 24, (i + 1) * 24, -22,
               attack=.012, release=.4)

    leena = read("leena-extra")
    maya = read("maya-extra")
    lines = [
        (leena, .06, 6.32),
        (read("leena-trails-extra"), .14, 6.45),
        (maya, .09, 4.76),
        (maya, 6.23, 11.55),
        (leena, 14.38, 21.47),
        (leena, 22.31, 28.56),
        (leena, 29.41, 35.63),
        (leena, 37.23, 41.88),
        (maya, 13.49, 18.94),
    ]
    for number, (take, start, end) in enumerate(lines, 9):
        render("voice-" + str(number), take, start, end, -18)


if __name__ == "__main__":
    main()
