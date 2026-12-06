#!/usr/bin/env python3
"""
Gerador dos sprites do Cyber Detective (pixel art).

Todos os desenhos sao feitos numa grelha de 16x16 pixeis e ampliados 2x
(NEAREST) para 32x32, o que mantem o aspeto "pixel art" e os ficheiros
PNG muito pequenos. Os fundos (chao e paredes) sao tiles pequenos que o
Phaser repete com TileSprite, por isso nao existe nenhuma imagem de mapa
grande.

Uso:  python3 tools/gen_sprites.py
Saida: assets/imagens/*.png
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "assets" / "imagens"
OUT.mkdir(parents=True, exist_ok=True)

# ---------- paleta ----------
INK = (13, 19, 43, 255)        # azul-noite
OUTLINE = (8, 12, 28, 255)
SKIN = (242, 201, 160, 255)
HAT = (122, 92, 70, 255)
HAT_BAND = (255, 77, 109, 255)
COAT = (201, 166, 107, 255)
COAT_DARK = (150, 118, 70, 255)
PANTS = (74, 118, 180, 255)
SHOE = (96, 74, 62, 255)
CYAN = (76, 201, 240, 255)
CYAN_DARK = (28, 110, 150, 255)
WHITE = (240, 246, 255, 255)
RED = (255, 77, 109, 255)
GREEN = (80, 220, 140, 255)
ORANGE = (255, 159, 28, 255)
PURPLE = (150, 70, 220, 255)
PURPLE_DARK = (90, 35, 140, 255)
GREY = (141, 153, 174, 255)
CLEAR = (0, 0, 0, 0)


class Canvas:
    """Pequena tela 16x16 com utilitarios de desenho sem anti-aliasing."""

    def __init__(self, w=16, h=16):
        self.im = Image.new("RGBA", (w, h), CLEAR)
        self.d = ImageDraw.Draw(self.im)

    def px(self, x, y, c):
        if 0 <= x < self.im.width and 0 <= y < self.im.height:
            self.im.putpixel((x, y), c)

    def rect(self, x0, y0, x1, y1, c):
        self.d.rectangle([x0, y0, x1, y1], fill=c)

    def ellipse(self, x0, y0, x1, y1, outline=None, fill=None):
        self.d.ellipse([x0, y0, x1, y1], outline=outline, fill=fill)

    def line(self, pts, c):
        self.d.line(pts, fill=c)

    def up(self, s=2):
        return self.im.resize((self.im.width * s, self.im.height * s), Image.NEAREST)


def save(img, name):
    img.save(OUT / name, optimize=True)
    print("  ->", name, img.size)


# ---------- jogador (detetive) ----------
def player_frame(direction, step):
    """direction: down|left|right|up ; step: 0..3 (ciclo de caminhada)."""
    c = Canvas()
    bob = 1 if step in (1, 3) else 0          # corpo sobe ligeiramente a meio do passo
    leg_a = {0: 0, 1: 1, 2: 0, 3: -1}[step]    # deslocamento das pernas

    def body_front():
        # chapeu
        c.rect(5, 0 - bob + 1, 10, 2 - bob + 1, HAT)
        c.rect(3, 3 - bob, 12, 3 - bob, HAT)
        c.rect(5, 2 - bob + 1, 10, 2 - bob + 1, HAT_BAND)
        # cabeca
        c.rect(5, 4 - bob, 10, 7 - bob, SKIN)
        # casaco
        c.rect(4, 8 - bob, 11, 12, COAT)
        c.rect(7, 8 - bob, 8, 12, COAT_DARK)         # botoes / abertura
        c.rect(4, 11, 11, 11, COAT_DARK)             # cinto
        # pernas
        c.rect(5, 13, 6, 14 + max(leg_a, 0), PANTS)
        c.rect(9, 13, 10, 14 + max(-leg_a, 0), PANTS)
        c.rect(5, 15 if leg_a <= 0 else 15, 6, 15, SHOE)
        c.rect(9, 15, 10, 15, SHOE)

    if direction == "down":
        body_front()
        c.px(6, 5 - bob, OUTLINE); c.px(9, 5 - bob, OUTLINE)       # olhos
        c.rect(2, 9 - bob, 3, 11 - bob + 0, COAT)                    # braco esq
        c.rect(12, 9 - bob, 13, 11, COAT)                            # braco dir
        c.px(2, 12, SKIN); c.px(13, 12, SKIN)
        # lupa na mao direita
        c.ellipse(13, 9, 15, 11, outline=CYAN)
    elif direction == "up":
        body_front()
        # costas: sem cara, cabelo escuro
        c.rect(5, 4 - bob, 10, 6 - bob, (60, 40, 30, 255))
        c.rect(5, 7 - bob, 10, 7 - bob, SKIN)
        c.rect(2, 9 - bob, 3, 11, COAT)
        c.rect(12, 9 - bob, 13, 11, COAT)
    else:
        flip = direction == "left"
        s = Canvas()
        # perfil virado para a direita; depois espelha-se se for esquerda
        s.rect(5, 1 - bob + 1, 10, 3 - bob, HAT)
        s.rect(4, 3 - bob, 13, 3 - bob, HAT)
        s.rect(5, 3 - bob, 10, 3 - bob, HAT_BAND)
        s.rect(5, 4 - bob, 10, 7 - bob, SKIN)
        s.px(9, 5 - bob, OUTLINE)
        s.rect(5, 8 - bob, 10, 12, COAT)
        s.rect(5, 11, 10, 11, COAT_DARK)
        # perna da frente / de tras
        s.rect(6 + leg_a, 13, 7 + leg_a, 15, PANTS)
        s.rect(8 - leg_a, 13, 9 - leg_a, 15, PANTS)
        s.px(7 + leg_a, 15, SHOE); s.px(9 - leg_a, 15, SHOE)
        # braco + lupa
        s.rect(7, 9 - bob, 8, 11, COAT_DARK)
        s.px(8, 12, SKIN)
        s.ellipse(10, 9, 13, 12, outline=CYAN)
        c = s
        if flip:
            c.im = c.im.transpose(Image.FLIP_LEFT_RIGHT)
    return c.up()


def make_player():
    sheet = Image.new("RGBA", (32 * 4, 32 * 4), CLEAR)
    for row, direction in enumerate(["down", "left", "right", "up"]):
        for col in range(4):
            sheet.paste(player_frame(direction, col), (col * 32, row * 32))
    save(sheet, "jogador.png")


# ---------- itens para analisar ----------
def item_email():
    c = Canvas()
    c.rect(1, 3, 14, 12, WHITE)
    c.d.rectangle([1, 3, 14, 12], outline=INK)
    for i in range(7):                      # aba do envelope (V)
        c.px(2 + i, 4 + i // 1 if i < 5 else 8, GREY)
        c.px(13 - i, 4 + i // 1 if i < 5 else 8, GREY)
    c.rect(3, 10, 5, 10, GREY)
    c.ellipse(11, 1, 14, 4, fill=RED, outline=OUTLINE)    # notificacao
    return c.up()


def item_link():
    c = Canvas()
    c.rect(0, 0, 15, 15, CLEAR)
    c.ellipse(1, 4, 8, 11, outline=CYAN, fill=(20, 40, 70, 255))
    c.ellipse(7, 4, 14, 11, outline=GREEN, fill=(20, 40, 70, 255))
    c.rect(6, 7, 9, 8, WHITE)                               # elo central
    return c.up()


def item_post():
    c = Canvas()
    c.rect(1, 2, 14, 13, (255, 243, 214, 255))
    c.d.rectangle([1, 2, 14, 13], outline=INK)
    c.ellipse(2, 3, 5, 6, fill=ORANGE, outline=OUTLINE)     # avatar
    c.rect(7, 4, 12, 4, GREY)
    c.rect(7, 6, 11, 6, GREY)
    c.rect(3, 8, 12, 8, GREY)
    c.rect(3, 10, 9, 10, GREY)
    c.px(12, 11, RED); c.px(11, 11, RED); c.px(13, 11, RED); c.px(12, 12, RED)  # coracao
    return c.up()


def item_news():
    c = Canvas()
    c.rect(1, 2, 14, 13, WHITE)
    c.d.rectangle([1, 2, 14, 13], outline=INK)
    c.rect(2, 3, 13, 5, INK)                                # titular
    c.rect(3, 4, 8, 4, WHITE)
    c.rect(2, 7, 6, 11, CYAN_DARK)                          # fotografia
    c.rect(8, 7, 13, 7, GREY)
    c.rect(8, 9, 13, 9, GREY)
    c.rect(8, 11, 12, 11, GREY)
    return c.up()


def item_shield():
    c = Canvas()
    shape = [
        (3, 2, 12, 2), (2, 3, 13, 8), (3, 9, 12, 10), (4, 11, 11, 11),
        (5, 12, 10, 12), (6, 13, 9, 13),
    ]
    for x0, y0, x1, y1 in shape:
        c.rect(x0, y0, x1, y1, GREEN)
    c.rect(7, 4, 8, 10, WHITE)
    c.rect(5, 6, 10, 7, WHITE)
    return c.up()


def enemy_frame(step):
    c = Canvas()
    c.ellipse(3, 4, 12, 12, fill=PURPLE, outline=PURPLE_DARK)
    c.rect(5, 7, 6, 8, RED); c.rect(9, 7, 10, 8, RED)         # olhos
    c.px(6, 8, WHITE); c.px(10, 8, WHITE)
    c.rect(6, 11, 9, 11, PURPLE_DARK)                          # boca
    # patas (2 frames)
    for i, x in enumerate([2, 4, 11, 13]):
        dy = 1 if (i + step) % 2 == 0 else 0
        c.rect(x, 12 + dy, x, 14 + dy, PURPLE_DARK)
    c.px(5, 3, PURPLE_DARK); c.px(10, 3, PURPLE_DARK)          # antenas
    c.px(4, 2, PURPLE_DARK); c.px(11, 2, PURPLE_DARK)
    return c.up()


def make_items():
    sheet = Image.new("RGBA", (32 * 5, 32), CLEAR)
    for i, f in enumerate([item_email, item_link, item_post, item_news, item_shield]):
        sheet.paste(f(), (i * 32, 0))
    save(sheet, "itens.png")
    enemy = Image.new("RGBA", (64, 32), CLEAR)
    enemy.paste(enemy_frame(0), (0, 0))
    enemy.paste(enemy_frame(1), (32, 0))
    save(enemy, "virus.png")


# ---------- cenario ----------
def make_floor():
    """Tile 64x64 repetivel (TileSprite). Linhas de grelha + tracos de circuito."""
    c = Canvas(32, 32)
    base = (11, 19, 43, 255)
    alt = (14, 24, 52, 255)
    line = (28, 44, 84, 255)
    trace = (24, 78, 110, 255)
    c.rect(0, 0, 31, 31, base)
    c.rect(0, 0, 15, 15, alt); c.rect(16, 16, 31, 31, alt)
    c.rect(0, 0, 31, 0, line); c.rect(0, 0, 0, 31, line)
    c.rect(16, 16, 16, 16, trace)
    # trilho de circuito que atravessa a borda (continuo ao repetir)
    c.line([(0, 8), (8, 8), (8, 4)], trace)
    c.line([(16, 24), (24, 24), (24, 31)], trace)
    c.px(8, 3, CYAN_DARK); c.px(24, 31, CYAN_DARK)
    save(c.up(), "chao.png")                                  # 64x64


def make_wall():
    c = Canvas()
    c.rect(0, 0, 15, 15, (24, 32, 66, 255))
    c.rect(0, 0, 15, 1, CYAN_DARK)
    c.rect(0, 7, 15, 7, (14, 20, 44, 255))
    c.rect(7, 0, 7, 7, (14, 20, 44, 255))
    c.rect(3, 8, 3, 15, (14, 20, 44, 255))
    c.rect(11, 8, 11, 15, (14, 20, 44, 255))
    save(c.up(), "parede.png")                                    # 32x32


def make_rack():
    c = Canvas()
    c.rect(2, 1, 13, 14, (30, 36, 70, 255))
    c.d.rectangle([2, 1, 13, 14], outline=OUTLINE)
    for y in (3, 6, 9, 12):
        c.rect(4, y, 11, y + 1, (16, 22, 48, 255))
        c.px(5, y, GREEN); c.px(7, y, CYAN if y % 2 else ORANGE)
        c.rect(9, y, 11, y, GREY)
    save(c.up(), "rack.png")


def make_misc():
    # faisca para particulas (4x4)
    s = Image.new("RGBA", (4, 4), WHITE)
    save(s, "faisca.png")
    # logotipo: lupa com cadeado
    c = Canvas(32, 32)
    c.ellipse(2, 2, 22, 22, outline=CYAN, fill=(16, 32, 64, 255))
    c.ellipse(3, 3, 21, 21, outline=CYAN_DARK)
    c.line([(19, 19), (29, 29)], CYAN)
    c.line([(20, 19), (30, 29)], CYAN)
    c.line([(19, 20), (29, 30)], CYAN)
    c.rect(8, 11, 16, 17, ORANGE)                               # corpo do cadeado
    c.ellipse(9, 5, 15, 13, outline=WHITE)                      # argola
    c.rect(11, 13, 13, 15, INK)
    save(c.up(2), "logo.png")                                   # 64x64


if __name__ == "__main__":
    print("A gerar sprites em", OUT)
    make_player()
    make_items()
    make_floor()
    make_wall()
    make_rack()
    make_misc()
    print("Concluido.")
