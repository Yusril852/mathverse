export type Point = readonly [x: number, z: number];

export const NEXUS_BOUND = 34;
export const NEXUS_SPAWN = { x: 0, z: 8, rotY: Math.PI };

export const BRIDGE_Z = -4.54;
export const BRIDGE_CENTER_X = 12.5;
export const BRIDGE_HALF_LENGTH = 2.16;

export const gates = [
  {
    id: "gate-geometri",
    name: "Geometri",
    at: [-19, -12],
    action: [-16.6, -10.4],
    color: "#b667f4",
    path: [
      [0, 8],
      [0, 3],
      [-7, 2],
      [-8, BRIDGE_Z],
      [-(BRIDGE_CENTER_X - BRIDGE_HALF_LENGTH), BRIDGE_Z],
      [-(BRIDGE_CENTER_X + BRIDGE_HALF_LENGTH), BRIDGE_Z],
      [-17, BRIDGE_Z],
      [-16.6, -10.4],
      [-19, -12],
    ],
  },
  {
    id: "gate-aljabar",
    name: "Aljabar",
    at: [0, -24],
    action: [0, -21],
    color: "#53e5ac",
    path: [
      [0, 8],
      [0, 3],
      [-3.9, 2.2],
      [-3.9, -4],
      [0, -10],
      [0, -21],
      [0, -24],
    ],
  },
  {
    id: "gate-statistika",
    name: "Statistika",
    at: [19, -12],
    action: [16.6, -10.4],
    color: "#43d7ef",
    path: [
      [0, 8],
      [0, 3],
      [7, 2],
      [8, BRIDGE_Z],
      [BRIDGE_CENTER_X - BRIDGE_HALF_LENGTH, BRIDGE_Z],
      [BRIDGE_CENTER_X + BRIDGE_HALF_LENGTH, BRIDGE_Z],
      [17, BRIDGE_Z],
      [16.6, -10.4],
      [19, -12],
    ],
  },
] as const;
export type Gate = (typeof gates)[number];

export const promenades: Point[][] = [
  [
    [-16.6, -10.4],
    [-25, -7],
    [-24, 3],
    [-18, 6.8],
    [-16, 9],
    [-10, 10],
    [-9, 19],
    [0, 20],
    [9, 19],
    [10, 10],
    [16, 9],
    [18, 6.6],
    [24, 3],
    [25, -7],
    [16.6, -10.4],
  ],
  [
    [0, -15],
    [-10, -14],
    [-16.6, -10.4],
  ],
  [
    [0, -15],
    [10, -14],
    [16.6, -10.4],
  ],
  [
    [0, 8],
    [0, 20],
  ],
];
