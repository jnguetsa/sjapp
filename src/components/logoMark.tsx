// Géométrie EXACTE du logo de la maquette (viewBox d'origine 1024×1024, contenu centré sur 520,505).
// Fichier généré à partir de sjdoc-interfaces-v6.svg, ne pas modifier à la main.

export const LOGO_VIEWBOX = '170 175 700 660';
export const LOGO_RATIO = 660 / 700;

/** Dégradé horizontal en coordonnées utilisateur (x: 170 → 870) */
export const LOGO_GRADIENT = {
    x1: 170,
    x2: 870,
    stops: [
        { offset: 0, color: '#00A2FF' },
        { offset: 0.55, color: '#2C87F0' },
        { offset: 1, color: '#1771CB' },
    ],
} as const;

/** Maillage du cerveau (trait 7) */
export const MESH_LINES: ReadonlyArray<readonly [number, number, number, number]> = [
    [420, 198, 581, 207],
    [420, 198, 296, 261],
    [420, 198, 475, 306],
    [581, 207, 475, 306],
    [581, 207, 625, 350],
    [581, 207, 726, 276],
    [296, 261, 475, 306],
    [296, 261, 222, 346],
    [296, 261, 337, 388],
    [475, 306, 337, 388],
    [475, 306, 475, 450],
    [475, 306, 625, 350],
    [222, 346, 337, 388],
    [222, 346, 193, 458],
    [337, 388, 193, 458],
    [337, 388, 475, 450],
    [337, 388, 323, 528],
    [193, 458, 323, 528],
    [193, 458, 226, 554],
    [475, 450, 323, 528],
    [475, 450, 431, 592],
    [475, 450, 625, 350],
    [323, 528, 226, 554],
    [323, 528, 348, 615],
    [323, 528, 431, 592],
    [625, 350, 726, 276],
    [726, 276, 806, 380],
    [806, 380, 846, 490],
];

/** Circuits (trait 8) */
export const CIRCUIT_PATHS: readonly string[] = [
    'M720 383 L682 420 L592 420 L502 497 L502 584 L555 636 L555 722 L560 750',
    'M431 592 L525 660 L527 718 L560 752 L563 804',
    'M562 508 L604 466 L742 466 L800 392',
    'M793 547 L652 547 L604 597 L604 768 Q604 780 593 780 Q582 780 582 768 L582 612 L560 588 L560 574 L630 506 L760 506 L786 478',
    'M713 595 L668 595 L632 627 L632 683 L606 709',
    'M692 653 L740 653 L805 585 L805 559',
    'M846 490 L830 512 L812 538',
    'M348 615 L447 651 L497 637',
];

/** Anneaux de fin de circuit (rayon 11, trait 6) */
export const CIRCUIT_RINGS: ReadonlyArray<readonly [number, number]> = [
    [727, 376],
    [553, 517],
    [794, 472],
    [805, 547],
    [725, 595],
    [680, 653],
    [563, 816],
];

/** Noeuds pleins [cx, cy, r] */
export const NODES: ReadonlyArray<readonly [number, number, number]> = [
    [420, 198, 20],
    [581, 207, 23],
    [296, 261, 14],
    [475, 306, 22],
    [222, 346, 19],
    [337, 388, 22],
    [193, 458, 23],
    [475, 450, 23],
    [323, 528, 20],
    [226, 554, 15],
    [348, 615, 14],
    [431, 592, 16],
    [625, 350, 20],
    [726, 276, 19],
    [806, 380, 20],
    [846, 490, 20],
];