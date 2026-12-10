/* ============================================================
   sprites.js - 코드로 그리는 20x20 도트 스프라이트 + 8x8 아이콘
   (이미지 파일 없이 동작합니다. 나중에 PNG로 교체하려면
    PTD.Sprites.get(id)가 20x20 캔버스를 돌려주도록만 유지하면 됩니다.)
   op: ['E',cx,cy,rx,ry,색] 타원 / ['R',x,y,w,h,색] 사각형 / ['P',x,y,색] 점
       ['T',x1,y1,x2,y2,x3,y3,색] 삼각형 / ['L',x1,y1,x2,y2,색] 선
       op 이름 뒤에 m을 붙이면(Em, Rm ...) 좌우 대칭으로 한 번 더 그립니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, S = 2, N = 20 * S, OUT = '#1c1830'; // 20x20 좌표계로 그린 뒤 2배 해상도(40x40)로 래스터라이즈 + 자동 셰이딩
  const K = '#1c1c28', W = '#fafafa';

  const D = {};
  /* ---------- 이상해씨 계열 ---------- */
  const TEAL = '#70c0a8', TEALD = '#4a9a82', BULB = '#58b848', BULBD = '#2f8a3a';
  D.bulbasaur = [
    ['E', 10, 5.5, 4.6, 4, BULB], ['E', 8.6, 4.4, 1.6, 1.1, '#88d868'], ['R', 9, 1, 2, 2, BULBD],
    ['E', 10, 13, 7, 5, TEAL], ['Tm', 3, 6, 4, 11, 8, 10, TEAL], ['Pm', 4, 7, '#2a5a48'],
    ['Rm', 5, 10, 2, 2, '#e83838'], ['Pm', 6, 10, W], ['R', 8, 14, 4, 1, K],
    ['Pm', 4, 14, TEALD], ['Pm', 7, 16, TEALD], ['Rm', 3, 16, 3, 2, TEALD]
  ];
  D.ivysaur = [
    ['E', 10, 5.5, 5.4, 4.2, BULB], ['E', 10, 3.6, 2.4, 2.2, '#f070a0'], ['P', 10, 2, '#f8b0cc'], ['E', 7.6, 5, 1.4, 1, '#88d868'],
    ['E', 10, 13.5, 7.6, 5, TEAL], ['Tm', 3, 6, 4, 11, 8, 10, TEAL], ['Pm', 4, 7, '#2a5a48'],
    ['Rm', 5, 10, 2, 2, '#e83838'], ['Pm', 6, 10, W], ['R', 8, 14, 4, 1, K],
    ['Pm', 4, 13, TEALD], ['Pm', 8, 17, TEALD], ['Rm', 3, 16, 3, 2, TEALD]
  ];
  D.venusaur = [
    ['E', 10, 8.8, 7.2, 1.8, '#2f8a3a'], ['E', 10, 4.6, 8.4, 3.6, '#e85878'], ['E', 10, 4.6, 3.2, 2, '#f8d030'], ['Pm', 3, 3, '#f890a8'], ['Pm', 5, 6, '#c03858'],
    ['E', 10, 14, 8.6, 5, TEAL], ['Tm', 2, 8, 3, 13, 8, 12, TEAL], ['Pm', 3, 9, '#2a5a48'],
    ['Rm', 4, 11, 2, 2, '#e83838'], ['Pm', 5, 11, W], ['R', 8, 15, 4, 1, K],
    ['Pm', 4, 14, TEALD], ['Rm', 2, 17, 3, 2, TEALD]
  ];

  /* ---------- 파이리 계열 ---------- */
  const OR = '#f08030', ORD = '#d05820', CREAM = '#f8d890', FLAME = '#f8d030', FLAMER = '#e84820';
  D.charmander = [
    ['R', 15, 15, 2, 2, OR], ['R', 16, 13, 2, 2, OR], ['R', 17, 11, 2, 2, OR], ['E', 17.5, 8.6, 1.9, 2.6, FLAME], ['E', 17.5, 9.4, 1, 1.5, FLAMER],
    ['E', 10, 13.5, 4.6, 5, OR], ['E', 10, 14.6, 2.8, 3.6, CREAM], ['Em', 5, 13, 1.3, 1.8, OR],
    ['E', 10, 8, 5.2, 4.4, OR], ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['R', 9, 10, 2, 1, '#a03020'], ['Em', 7, 18, 2, 1.2, ORD]
  ];
  D.charmeleon = [
    ['R', 14, 15, 3, 2, '#c03828'], ['R', 16, 12, 2, 4, '#c03828'], ['R', 17, 9, 2, 3, '#c03828'], ['E', 17.5, 6.6, 2, 2.8, FLAME], ['E', 17.5, 7.5, 1.1, 1.6, FLAMER],
    ['E', 10, 13.5, 5, 5, '#d84830'], ['E', 10, 14.6, 3, 3.6, CREAM], ['Em', 4.8, 13, 1.4, 2, '#d84830'],
    ['E', 10, 8, 5, 4.4, '#d84830'], ['E', 10, 10.2, 3, 2, '#e05838'], ['T', 8, 4, 10, 0, 12, 4, '#a02818'],
    ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['R', 8, 11, 4, 1, '#701818'], ['Em', 7, 18, 2.2, 1.2, '#b03020']
  ];
  D.charizard = [
    ['Tm', 1, 2, 8, 10, 3, 15, '#58b0b8'], ['Tm', 3, 5, 8, 10, 5, 13, '#88d0c8'],
    ['R', 15, 16, 3, 1, OR], ['R', 17, 13, 2, 4, OR], ['E', 17.5, 10.8, 1.8, 2.4, FLAME], ['E', 17.5, 11.5, 1, 1.4, FLAMER],
    ['E', 10, 13.5, 4.8, 5, OR], ['E', 10, 14.6, 3, 3.8, CREAM], ['Em', 5, 13, 1.4, 2, OR],
    ['E', 10, 7, 4.2, 3.8, OR], ['E', 10, 9, 2.4, 1.6, '#f09848'], ['Tm', 6, 4, 4, 0, 7, 1, '#e8e8f0'],
    ['Pm', 8, 6, K], ['Em', 7, 18, 2.2, 1.2, ORD]
  ];

  /* ---------- 꼬부기 계열 ---------- */
  const BL = '#58b0e0', BLD = '#3a88c0', SHELL = '#a87830', BELLY = '#f8e8a0';
  D.squirtle = [
    ['R', 15, 14, 2, 1, BL], ['R', 17, 12, 1, 3, BL], ['P', 16, 11, BL],
    ['E', 10, 14, 5.4, 4.8, SHELL], ['E', 10, 14.2, 3.8, 4, BELLY], ['R', 8, 14, 4, 1, '#c8a860'], ['Em', 5, 12.5, 1.4, 1.8, BL],
    ['E', 10, 8, 5.2, 4.4, BL], ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['R', 9, 10, 2, 1, K], ['Em', 7, 18, 2, 1.2, BL]
  ];
  D.wartortle = [
    ['E', 17, 12, 2.4, 3.6, '#f2f6fc'], ['R', 15, 14, 2, 1, BL],
    ['E', 10, 14, 5.6, 4.8, '#8c6a30'], ['E', 10, 14.2, 3.8, 4, BELLY], ['R', 8, 14, 4, 1, '#c8a860'], ['Em', 5, 12.5, 1.4, 1.8, '#4890d8'],
    ['Em', 3.8, 6, 1.8, 3.6, '#f2f6fc'], ['E', 10, 8, 5.2, 4.4, '#4890d8'], ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['R', 9, 10, 2, 1, K], ['Em', 7, 18, 2, 1.2, '#4890d8']
  ];
  D.blastoise = [
    ['Rm', 3, 2, 2, 7, '#d0d0d8'], ['Rm', 3, 1, 2, 1, '#505060'], ['Rm', 3, 5, 2, 1, '#9a9aa8'],
    ['E', 10, 14, 6.4, 5, '#7c6240'], ['E', 10, 14.2, 4.2, 4.2, BELLY], ['R', 7, 14, 6, 1, '#c8a860'], ['Em', 5, 12, 1.6, 2, '#4a88d0'],
    ['Em', 5.2, 7, 1.4, 2, '#2a5a98'], ['E', 10, 8, 4.8, 4, '#4a88d0'], ['E', 10, 10.2, 3, 1.6, '#5a98e0'], ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['R', 8, 11, 4, 1, K],
    ['Em', 7, 18, 2.4, 1.2, '#4a88d0']
  ];

  /* ---------- 구구 / 꼬렛 ---------- */
  D.pidgey = [
    ['Em', 4.4, 12.5, 2, 4.4, '#a88050'], ['R', 9, 17, 2, 2, '#a07848'],
    ['E', 10, 13, 5.2, 5, '#c09868'], ['E', 10, 14.6, 3.4, 3.4, '#f8e8c0'],
    ['E', 10, 7.4, 4.4, 3.8, '#c09868'], ['E', 10, 3.8, 1.8, 2, '#e0b878'], ['Pm', 7, 7, K], ['Pm', 7, 6, W],
    ['T', 8.4, 8.4, 11.6, 8.4, 10, 11, '#f8a838'], ['Pm', 8, 18, '#f8c868']
  ];
  D.rattata = [
    ['R', 14, 15, 3, 1, '#f0b0b8'], ['R', 16, 12, 1, 4, '#f0b0b8'], ['R', 17, 11, 1, 1, '#f0b0b8'],
    ['E', 10, 13, 5, 4.8, '#a070b8'], ['E', 10, 14.2, 3, 3.2, '#f8e8d0'],
    ['Em', 5.4, 4.2, 2.2, 2.6, '#a070b8'], ['Pm', 5, 4, '#f0a0c0'],
    ['E', 10, 8, 4.8, 4, '#a070b8'], ['Pm', 8, 7, K], ['Pm', 8, 6, W], ['P', 10, 9, '#f0a0c0'], ['R', 9, 10, 2, 2, W], ['Pm', 3, 9, '#6a4a88'],
    ['Em', 7, 18, 2, 1.2, '#f8e8d0']
  ];

  /* ---------- 피카츄 / 라이츄 ---------- */
  const YEL = '#f8d030', YELD = '#d8a020';
  D.pikachu = [
    ['R', 15, 14, 3, 2, '#b07828'], ['R', 17, 9, 2, 6, YEL], ['R', 15, 7, 4, 2, YEL],
    ['E', 10, 13.5, 4.6, 4.6, YEL], ['R', 8, 12, 1, 1, '#a06828'], ['R', 11, 12, 1, 1, '#a06828'], ['Em', 5.4, 13, 1.4, 2, YEL],
    ['Tm', 4, 1, 5, 7, 9, 6, YEL], ['Rm', 4, 1, 1, 3, '#2a2438'],
    ['E', 10, 8.6, 5.6, 4.4, YEL], ['Em', 4.4, 10, 1.5, 1.5, '#e84848'],
    ['Pm', 7, 8, K], ['Pm', 7, 7, W], ['R', 9, 10, 2, 1, '#703030'], ['Em', 7, 18, 2, 1.2, YEL]
  ];
  D.raichu = [
    ['L', 14, 16, 18, 16, '#b07828'], ['R', 17, 11, 2, 6, '#b07828'], ['R', 13, 9, 6, 2, YEL], ['R', 13, 7, 3, 2, YEL],
    ['E', 10, 13.5, 5.2, 4.8, '#e8902c'], ['E', 10, 14.6, 3, 3.4, '#f8d8a0'], ['Em', 4.8, 13, 1.5, 2.2, '#e8902c'],
    ['Tm', 3, 1, 4, 7, 8, 6, '#6a4828'], ['Pm', 4, 3, '#e8902c'],
    ['E', 10, 8.6, 5.4, 4.4, '#e8902c'], ['Em', 4.6, 10, 1.6, 1.6, YEL],
    ['Pm', 7, 8, K], ['Pm', 7, 7, W], ['R', 9, 10, 2, 1, '#703030'], ['Em', 7, 18, 2.2, 1.2, '#e8902c']
  ];

  /* ---------- 주뱃 / 야돈 / 꼬마돌 / 롱스톤 ---------- */
  D.zubat = [
    ['Tm', 1, 5, 8, 9, 4, 15, '#4858a8'], ['Tm', 1, 5, 4, 10, 1, 12, '#2f3a80'], ['Pm', 5, 12, '#2f3a80'],
    ['Tm', 6, 1, 7, 6, 9, 5, '#5868c0'], ['E', 10, 9, 3.6, 3.6, '#5868c0'],
    ['E', 10, 11.6, 2.4, 1.8, '#e86078'], ['Pm', 9, 12, W], ['Pm', 9, 9, '#2a2438'], ['E', 10, 15, 2, 1.6, '#5868c0']
  ];
  D.slowpoke = [
    ['L', 15, 15, 18, 17, '#f0a8b8'], ['E', 18, 17.4, 1.2, 1.2, '#f8e8e8'],
    ['E', 10, 13.4, 6, 4.6, '#f090a8'], ['E', 10, 8.2, 5.6, 4.6, '#f090a8'], ['Em', 5, 4.4, 1.7, 1.7, '#f090a8'],
    ['E', 10, 10.6, 3.6, 2.2, '#f8e0c8'], ['Pm', 6, 7, K], ['Pm', 6, 6, W], ['Pm', 9, 10, '#a05060'], ['Em', 6.4, 18, 2.2, 1.2, '#f8e0c8']
  ];
  D.geodude = [
    ['E', 10, 11, 5.6, 6, '#a09890'], ['Pm', 6, 14, '#78706c'], ['Pm', 12, 15, '#78706c'], ['P', 9, 15, '#78706c'], ['P', 12, 7, '#b8b0a8'],
    ['Em', 3.2, 10.6, 2.4, 2.8, '#a09890'], ['Em', 2.4, 14, 1.9, 1.9, '#8a827c'],
    ['Rm', 6, 8, 3, 2, '#4a4650'], ['Rm', 7, 10, 2, 2, W], ['Pm', 8, 11, K], ['R', 8, 14, 4, 1, K]
  ];
  D.onix = [
    ['E', 4.6, 14.4, 2.4, 2.2, '#8a8a94'], ['E', 7.4, 16.4, 3, 2.6, '#a8a8b0'], ['E', 12, 15.4, 3.4, 3, '#8a8a94'],
    ['E', 13.2, 10.8, 3.6, 3.2, '#a8a8b0'], ['E', 10.4, 7.2, 3.8, 3.2, '#8a8a94'],
    ['E', 7, 4.6, 4, 3.6, '#a8a8b0'], ['T', 5, 3, 6, 0, 8, 3, '#6a6a74'],
    ['P', 7, 5, K], ['P', 7, 4, W], ['P', 9, 4, K], ['P', 9, 3, W], ['R', 6, 7, 3, 1, K],
    ['Pm', 6, 12, '#6a6a74'], ['P', 14, 9, '#6a6a74'], ['P', 12, 17, '#6a6a74'], ['P', 9, 7, '#6a6a74']
  ];

  /* ---------- 고오스 계열 ---------- */
  D.gastly = [
    ['Em', 3.4, 6, 2.2, 2.2, '#6a58a8'], ['Em', 4.6, 15, 2, 2, '#6a58a8'], ['E', 10, 2.6, 2, 1.8, '#6a58a8'],
    ['E', 10, 10, 6.6, 6.6, '#6a58a8'], ['E', 10, 10.4, 5, 5, '#2a2040'],
    ['Rm', 6, 7, 2, 3, W], ['Pm', 7, 9, K], ['E', 10, 13, 3.2, 1.8, '#c82838'], ['Pm', 8, 12, W], ['P', 10, 14, '#f06070']
  ];
  D.haunter = [
    ['E', 10, 9.4, 6.8, 6.4, '#5a4890'], ['Tm', 3, 6, 4, 1, 7, 4, '#5a4890'], ['Tm', 12, 3, 10, 0, 8, 3, '#5a4890'],
    ['Em', 2.6, 14.6, 2.2, 2.6, '#6a58a8'], ['Pm', 1, 17, '#6a58a8'], ['Pm', 3, 18, '#6a58a8'],
    ['Rm', 5, 6, 3, 2, W], ['Pm', 7, 7, '#e83048'], ['Pm', 6, 6, '#2a2438'],
    ['E', 10, 12.4, 5, 2.6, '#c82838'], ['R', 6, 11, 8, 1, W], ['E', 10, 14, 2, 1.1, '#f06070'], ['E', 10, 17.2, 3.6, 1.6, '#5a4890']
  ];
  const GP = '#6050a0';
  D.gengar = [
    ['Tm', 3, 1, 5, 5, 8, 4, GP], ['Tm', 1, 5, 4, 8, 6, 5, GP], ['Pm', 8, 0, GP],
    ['E', 10, 14, 6.4, 4.8, GP], ['E', 10, 8.6, 6.8, 4.8, GP], ['Em', 3.4, 13.6, 1.8, 2.6, GP], ['Em', 6.5, 18, 2.6, 1.3, '#4a3c88'],
    ['Rm', 5, 6, 3, 2, W], ['Pm', 6, 7, '#e83048'], ['Pm', 7, 7, '#e83048'],
    ['E', 10, 11.2, 4.6, 1.8, '#e04050'], ['R', 6, 10, 8, 1, W], ['Pm', 7, 12, W], ['Pm', 6, 17, '#4a3c88'],
    ['Pm', 3, 14, '#4a3c88']
  ];

  /* ---------- 이브이 / 부스터 ---------- */
  D.eevee = [
    ['E', 16.8, 13.4, 2.6, 3.6, '#c08848'], ['E', 17, 10.8, 1.8, 1.8, '#f8e0b8'],
    ['E', 10, 13.6, 5, 4.6, '#c08848'], ['E', 10, 11, 4.4, 2.4, '#f8e0b8'], ['Em', 5.8, 15, 1.2, 1.6, '#c08848'],
    ['Tm', 3, 0, 4, 7, 8, 5, '#c08848'], ['Pm', 4, 3, '#e8b890'], ['Pm', 4, 2, '#e8b890'],
    ['E', 10, 7.6, 5.2, 4.2, '#c08848'], ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['P', 10, 9, K], ['Em', 7, 18, 2, 1.2, '#a07038']
  ];
  D.flareon = [
    ['E', 16.8, 13.2, 2.8, 3.8, '#e86830'], ['E', 17, 10.6, 1.9, 1.9, '#f8e8b0'],
    ['E', 10, 13.6, 5, 4.6, '#e86830'], ['E', 10, 11, 6, 3, '#f8e8b0'], ['Pm', 4, 10, '#f8e8b0'], ['Pm', 3, 12, '#f8e8b0'],
    ['Tm', 3, 0, 4, 7, 8, 5, '#e86830'], ['Pm', 4, 3, '#f8d8a0'], ['Pm', 4, 2, '#f8d8a0'],
    ['E', 10, 7.6, 5, 4.2, '#e86830'], ['Rm', 7, 7, 1, 2, K], ['Pm', 7, 7, W], ['P', 10, 9, K], ['Em', 7, 18, 2, 1.2, '#c04820']
  ];

  /* ---------- 갸라도스 / 잠만보 / 망나뇽 ---------- */
  D.gyarados = [
    ['E', 10, 17, 5.6, 2.6, '#386ab0'], ['E', 10, 13.6, 4.2, 3.2, '#4a88d0'], ['E', 10, 10, 3.4, 2.6, '#386ab0'],
    ['R', 9, 12, 2, 1, '#f8e8c0'], ['R', 9, 15, 2, 1, '#f8e8c0'], ['Tm', 3, 2, 5, 8, 2, 8, '#f0d060'], ['Tm', 2, 1, 5, 1, 7, 5, '#f0d060'],
    ['E', 10, 5.4, 5.6, 4.2, '#4a88d0'], ['E', 10, 8.2, 3.6, 1.6, '#e0505a'], ['Pm', 8, 8, W], ['Pm', 9, 6, K], ['Rm', 7, 3, 2, 1, K], ['Pm', 6, 4, '#e03030']
  ];
  const SNB = '#38586c', SNC = '#f8e8c8';
  D.snorlax = [
    ['E', 10, 14.2, 8.2, 5.4, SNB], ['E', 10, 14.8, 5.6, 4.2, SNC], ['Em', 3, 15, 2, 2, SNB], ['Rm', 2, 16, 2, 1, W],
    ['Tm', 5, 1, 6, 5, 9, 3, SNB], ['E', 10, 7.4, 5.8, 4.4, SNB], ['E', 10, 8.6, 4.2, 3, SNC],
    ['Rm', 6, 7, 2, 1, K], ['E', 10, 9.6, 1.4, 0.9, '#a89878'], ['Em', 6.6, 18, 2.8, 1.3, SNC]
  ];
  D.dragonite = [
    ['Tm', 2, 4, 6, 9, 4, 13, '#68b0b8'], ['E', 16.4, 16.4, 2.4, 1.5, '#f0a848'],
    ['E', 10, 13.6, 5.4, 5, '#f0a848'], ['E', 10, 14.2, 3.4, 4, '#f8e8b0'], ['Em', 4.6, 12.4, 1.5, 2.2, '#f0a848'], ['Em', 7, 18, 2.4, 1.2, '#e08838'],
    ['E', 10, 6.4, 4.2, 3.6, '#f0a848'], ['E', 10, 8.2, 2.4, 1.4, '#f8c878'], ['Pm', 8, 2, '#68b0b8'], ['Pm', 7, 1, '#68b0b8'], ['Pm', 8, 6, K], ['Pm', 8, 5, W]
  ];

  /* ---------- 전설 ---------- */
  D.mewtwo = [
    ['L', 13, 16, 16, 13, '#a060c0'], ['L', 16, 13, 18, 14, '#a060c0'], ['E', 18, 14, 1.3, 1.3, '#a060c0'],
    ['Rm', 7, 15, 2, 4, '#d8c8e0'], ['E', 10, 11.4, 3.6, 4.2, '#d8c8e0'], ['E', 10, 12.4, 2, 2.6, '#a070c0'],
    ['Em', 5.2, 10.4, 1.2, 3.2, '#d8c8e0'], ['R', 9, 7, 2, 2, '#d8c8e0'],
    ['E', 10, 4.6, 3.2, 3.2, '#d8c8e0'], ['Tm', 6, 1, 6, 4, 8, 3, '#d8c8e0'], ['Tm', 6, 3, 5, 6, 8, 5, '#a070c0'],
    ['Pm', 8, 4, '#5a30a0'], ['Pm', 8, 5, '#5a30a0']
  ];
  D.articuno = [
    ['Tm', 1, 3, 7, 8, 6, 15, '#58a8e8'], ['Tm', 3, 6, 7, 9, 6, 13, '#a8dcf8'],
    ['R', 9, 15, 2, 4, '#3a88d0'], ['Pm', 8, 18, '#3a88d0'], ['Pm', 7, 17, '#a8dcf8'],
    ['E', 10, 10.6, 3.2, 5, '#7cc8f0'], ['E', 10, 12, 1.8, 3, '#e8f4fc'], ['E', 10, 5.4, 2.8, 2.8, '#7cc8f0'],
    ['R', 9, 1, 2, 3, '#3a88d0'], ['Pm', 8, 2, '#3a88d0'], ['Pm', 8, 5, K], ['P', 10, 7, '#e8a838']
  ];
  D.zapdos = [
    ['Tm', 1, 2, 7, 8, 5, 14, '#f8d838'], ['Tm', 1, 2, 3, 7, 1, 9, '#2a2438'], ['Tm', 3, 8, 6, 9, 5, 14, '#2a2438'],
    ['R', 9, 15, 2, 4, '#f8d838'], ['Pm', 8, 18, '#2a2438'],
    ['E', 10, 11, 3.2, 4.6, '#f8d838'], ['E', 10, 5.6, 2.8, 2.8, '#f8d838'],
    ['Tm', 7, 0, 8, 4, 9, 2, '#f8d838'], ['Pm', 8, 5, K], ['T', 9, 6.8, 11, 6.8, 10, 9, '#e89838']
  ];

  /* ---------- 체육관 관장의 에이스 (보스 전용) ---------- */
  D.starmie = [
    ['T', 10, 0.5, 2.5, 13, 17.5, 13, '#a060d0'], ['T', 10, 19.5, 2.5, 7, 17.5, 7, '#a060d0'],
    ['T', 10, 3, 5, 12, 15, 12, '#b878e8'], ['T', 10, 17, 5, 8, 15, 8, '#b878e8'],
    ['E', 10, 10, 3.2, 3.2, '#e83048'], ['E', 10, 10, 1.6, 1.6, '#ff9aa8'], ['P', 9, 9, W]
  ];
  D.vileplume = [
    ['E', 10, 14.2, 5.2, 4.6, '#5078c8'], ['Pm', 7, 12, '#3a5aa8'], ['Em', 4.8, 14, 1.4, 2, '#5078c8'], ['Em', 7, 18, 2.2, 1.2, '#e8d8a0'],
    ['E', 10, 5, 8.8, 4.6, '#e04848'], ['E', 10, 5, 3.4, 2.4, '#f8d8d0'], ['E', 10, 5, 1.4, 1, '#e8b030'],
    ['Pm', 3, 4, W], ['Pm', 4, 7, W], ['Pm', 6, 2, W], ['Pm', 7, 8, '#b82828'], ['Pm', 2, 6, '#b82828'],
    ['Pm', 7, 11, K], ['Pm', 7, 10, W], ['R', 9, 14, 2, 1, '#2a2438']
  ];
  D.weezing = [
    ['E', 4.6, 4.8, 2, 2, '#c8c8d0'], ['E', 7, 3.2, 1.6, 1.6, '#d8d8e0'], ['E', 15.6, 3.2, 1.8, 1.8, '#c8c8d0'],
    ['E', 7.4, 12.4, 6, 5.8, '#9060b0'], ['E', 15, 7.4, 3.8, 3.8, '#9060b0'],
    ['P', 8, 8, '#b080d0'], ['P', 14, 4, '#b080d0'],
    ['R', 4, 10, 2, 2, W], ['P', 5, 11, K], ['R', 9, 10, 2, 2, W], ['P', 9, 11, K], ['R', 5, 15, 5, 1, '#e8e8e8'], ['P', 6, 16, '#e8e8e8'], ['P', 8, 16, '#e8e8e8'],
    ['P', 14, 6, K], ['P', 17, 6, K], ['R', 14, 9, 4, 1, '#e8e8e8'],
    ['R', 6, 7, 3, 1, '#f0e0b0'], ['P', 7, 6, '#f0e0b0'], ['P', 7, 8, '#f0e0b0']
  ];
  D.alakazam = [
    ['Rm', 2, 8, 1, 7, '#c8c8d0'], ['Rm', 1, 7, 3, 2, '#e0e0e8'],
    ['Tm', 5, 1, 5, 6, 8, 5, '#e8c060'], ['E', 10, 7, 4, 3.6, '#e8c060'], ['E', 10, 9.4, 2.4, 1.4, '#f0e8c8'],
    ['Em', 6.6, 10.6, 2.6, 1.7, W], ['Pm', 8, 6, K], ['P', 9, 9, K],
    ['E', 10, 14.2, 4.6, 4.4, '#e8c060'], ['R', 7, 12, 6, 3, '#a07040'], ['Em', 4.8, 13.4, 1.3, 3, '#e8c060'], ['Em', 7, 18, 2.4, 1.2, '#e8c060']
  ];
  D.arcanine = [
    ['E', 16.8, 12.4, 2.6, 4.4, '#f8e8b0'], ['E', 16.8, 16, 1.6, 1.6, '#f8e8b0'],
    ['E', 10, 14.8, 5.4, 4.2, '#f08030'], ['Pm', 6, 13, K], ['Pm', 6, 15, K], ['Pm', 5, 14, K], ['Rm', 6, 17, 3, 2, '#f08030'],
    ['E', 10, 11.6, 6.6, 3, '#f8e8b0'], ['E', 10, 7, 4.8, 4, '#f08030'], ['Tm', 5, 0, 5, 6, 8, 5, '#f08030'],
    ['Pm', 6, 3, K], ['E', 10, 9.6, 2.7, 1.7, '#f8e8b0'], ['Pm', 8, 6, K], ['Pm', 8, 7, W], ['R', 9, 9, 2, 1, K]
  ];
  D.rhydon = [
    ['E', 16.6, 15.6, 2.8, 1.7, '#8a889a'], ['T', 10, 0, 9, 5, 11, 5, '#e0e0e8'],
    ['E', 10, 13.8, 6.2, 5.6, '#9a98a8'], ['E', 10, 14.8, 3.6, 4, '#d8d0c8'], ['Em', 4.4, 12.4, 1.9, 2.8, '#9a98a8'], ['Em', 6.6, 18, 2.8, 1.4, '#9a98a8'],
    ['Pm', 5, 9, '#7a788a'], ['P', 10, 10, '#7a788a'],
    ['E', 10, 6.4, 4.8, 3.8, '#9a98a8'], ['Pm', 8, 5, K], ['Pm', 8, 4, W], ['R', 8, 8, 4, 1, K], ['Tm', 4, 7, 3, 4, 5, 9, '#7a788a']
  ];

  /* ---------- 배지 (체육관 클리어 보상) ---------- */
  D.badge1 = [['E', 10, 10, 6.4, 6.4, '#a8a8b0'], ['E', 10, 10, 4, 4, '#7a7a86'], ['P', 8, 8, '#d8d8e0'], ['R', 9, 9, 2, 2, '#c0c0c8']];
  D.badge2 = [['T', 10, 2, 5, 10, 15, 10, '#4a90e0'], ['E', 10, 12, 5.2, 5.2, '#4a90e0'], ['E', 8.4, 12, 1.3, 1.8, '#b8e0ff']];
  D.badge3 = [['E', 10, 10, 6.6, 6.6, '#f09030'], ['T', 12, 3, 6, 11, 10, 11, '#ffe848'], ['T', 9, 9, 14, 9, 8, 17, '#ffe848']];
  D.badge4 = [['E', 10, 4.6, 2.6, 2.6, '#f05050'], ['E', 15, 7.4, 2.6, 2.6, '#f0c030'], ['E', 15, 12.6, 2.6, 2.6, '#58c858'], ['E', 10, 15.4, 2.6, 2.6, '#40b0f0'], ['E', 5, 12.6, 2.6, 2.6, '#a060e0'], ['E', 5, 7.4, 2.6, 2.6, '#f070b0'], ['E', 10, 10, 2.8, 2.8, '#fff8d0']];
  D.badge5 = [['E', 6.6, 7, 3.6, 3.6, '#f070b0'], ['E', 13.4, 7, 3.6, 3.6, '#f070b0'], ['T', 3.2, 8.6, 16.8, 8.6, 10, 17.5, '#f070b0'], ['P', 6, 5, '#ffc8e0']];
  D.badge6 = [['E', 10, 10, 6.6, 6.6, '#e8b830'], ['E', 10, 10, 4.2, 4.2, '#f8e070'], ['E', 10, 10, 1.6, 1.6, '#a07818'], ['P', 8, 7, W]];
  D.badge7 = [['T', 10, 1.5, 5, 11, 15, 11, '#e84820'], ['E', 10, 12.6, 5.4, 5.4, '#e84820'], ['E', 10, 13.4, 2.8, 3.2, '#f8d030']];
  D.badge8 = [['E', 10, 10, 6.6, 6.6, '#48a048'], ['E', 10, 10, 4.2, 4.2, '#80d070'], ['R', 9, 4, 2, 12, '#2f7a2f'], ['R', 4, 9, 12, 2, '#2f7a2f']];

  D.badge9 = [['E', 10, 10, 7, 7, '#f0c030'], ['E', 10, 10, 5, 5, '#fff0a0'], ['T', 10, 3, 7, 10, 13, 10, '#e84820'], ['T', 10, 17, 7, 10, 13, 10, '#4890e0'], ['E', 10, 10, 2, 2, W]];

  /* ---------- 렌더 ---------- */
  function setPx(px, x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) px[y * N + x] = c; }
  function draw(px, op, mirror) {
    const t = op[0].charAt(0), m = (op[0].length > 1 && op[0].charAt(1) === 'm') && !mirror;
    const put = function (x, y, c) { setPx(px, x, y, c); if (m) setPx(px, N - 1 - x, y, c); };
    if (t === 'P') { for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) put(Math.round(op[1]) * S + i, Math.round(op[2]) * S + j, op[3]); }
    else if (t === 'R') { for (let y = 0; y < op[4] * S; y++) for (let x = 0; x < op[3] * S; x++) put(op[1] * S + x, op[2] * S + y, op[5]); }
    else if (t === 'E') {
      const cx = op[1] * S, cy = op[2] * S, rx = op[3] * S, ry = op[4] * S;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) put(x, y, op[5]); }
    } else if (t === 'T') {
      const ax = op[1] * S, ay = op[2] * S, bx = op[3] * S, by = op[4] * S, cx = op[5] * S, cy = op[6] * S, col = op[7];
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!area) return;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const px_ = x + 0.5, py_ = y + 0.5;
        const w1 = ((bx - ax) * (py_ - ay) - (px_ - ax) * (by - ay)) / area, w2 = ((px_ - ax) * (cy - ay) - (cx - ax) * (py_ - ay)) / area, w0 = 1 - w1 - w2;
        const e = -0.03; if (w0 >= e && w1 >= e && w2 >= e) put(x, y, col);
      }
    } else if (t === 'L') {
      let x0 = Math.round(op[1] * S), y0 = Math.round(op[2] * S); const x1 = Math.round(op[3] * S), y1 = Math.round(op[4] * S);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
      for (let i = 0; i < 120; i++) { for (let j = 0; j < S; j++) for (let k = 0; k < S; k++) put(x0 + k, y0 + j, op[5]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
    }
  }
  /* ---- 색 유틸 ---- */
  const cc = {};
  function rgbOf(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function hx(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function shade(h, k) { // k>0 밝게, k<0 어둡게 (약간 보라빛으로 틴트해 도트 느낌을 살림)
    const key = h + k; if (cc[key]) return cc[key]; const c = rgbOf(h);
    // 밝은 쪽은 따뜻한 노란빛, 어두운 쪽은 차가운 보랏빛으로 색상을 살짝 이동 (도트 아트의 색 이동 기법)
    const r = k >= 0 ? c.map(function (v, i) { return v + (255 - v) * k * (i === 2 ? 0.8 : 1) + (i === 0 ? 5 : i === 1 ? 2 : 0) * k * 4; }) : c.map(function (v, i) { return v * (1 + k) * (i === 2 ? 1.12 : i === 0 ? 0.94 : 0.98); });
    return (cc[key] = hx(r));
  }
  function lum(h) { const c = rgbOf(h); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }
  function build(ops) {
    const px = new Array(N * N).fill(null);
    for (const op of ops) draw(px, op, false);
    const at = function (a, x, y) { return (x < 0 || y < 0 || x >= N || y >= N) ? null : a[y * N + x]; };
    // 1) 셰이딩: 왼쪽 위에서 빛 → 위/왼쪽 가장자리는 밝게, 아래/오른쪽 가장자리는 어둡게, 같은 색 덩어리 안에서만
    const sh = px.slice();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = px[y * N + x]; if (!c) continue; const l = lum(c); if (l < 45 || l > 235) continue;
      const up = at(px, x, y - 2), lf = at(px, x - 2, y), dn = at(px, x, y + 2), rt = at(px, x + 2, y), ul = at(px, x - 1, y - 1);
      const edgeUp = up !== c && (!up || lum(up) >= 45), edgeLf = lf !== c && (!lf || lum(lf) >= 45);
      const edgeDn = dn !== c && (!dn || lum(dn) >= 45), edgeRt = rt !== c && (!rt || lum(rt) >= 45);
      if ((edgeUp && !up) || (edgeLf && !lf) || (!ul && (edgeUp || edgeLf))) sh[y * N + x] = shade(c, 0.28);
      else if ((edgeDn && !dn) || (edgeRt && !rt)) sh[y * N + x] = shade(c, -0.24);
    }
    // 2) 내부 음영: 아래쪽 1/3 은 살짝 어둡게 (볼륨감)
    let minY = N, maxY = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[y * N + x]) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const cut = minY + (maxY - minY) * 0.64;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = sh[y * N + x]; if (c && y > cut && lum(c) > 60 && lum(c) < 235 && px[y * N + x] === c) sh[y * N + x] = shade(c, (y > cut + (maxY - cut) * 0.55 ? -0.12 : -0.06) * (lum(c) > 190 ? 0.6 : 1)); }
    // 눈 반짝임: 2x2 짙은 점(눈)의 왼쪽 위에 흰 점
    const seen = {};
    for (let y = 1; y < N - 2; y++) for (let x = 1; x < N - 2; x++) {
      const i = y * N + x; if (seen[i] || !px[i] || lum(px[i]) > 45 || px[i] !== px[i + 1] || px[i] !== px[i + N] || px[i] !== px[i + N + 1]) continue;
      const u = px[i - 1], t = px[i - N]; if (!u || !t || lum(u) < 60 || lum(t) < 60) continue; // 주변이 밝은 면 위에 있는 눈만
      seen[i] = seen[i + 1] = seen[i + N] = seen[i + N + 1] = 1; if (px[i + 2] === px[i] || px[i + 2 * N] === px[i]) continue; // 입·선 제외
      sh[i] = '#ffffff';
    }
    // 3) 아웃라인: 인접한 색의 어두운 톤 (선택적 아웃라인) + 외곽은 짙은 색
    const out = sh.slice();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (px[y * N + x]) continue;
      const n = [at(px, x - 1, y), at(px, x + 1, y), at(px, x, y - 1), at(px, x, y + 1)].filter(Boolean);
      if (n.length) { const base = n.sort(function (a, b) { return lum(a) - lum(b); })[0]; out[y * N + x] = lum(base) < 45 ? OUT : shade(base, -0.72); }
    }
    return out;
  }

  function genOps(id) { const sp = PTD.SPRITE_SPECS && PTD.SPRITE_SPECS[id]; return sp && PTD.SpriteGen ? PTD.SpriteGen.make(sp) : null; }
  const cache = {}, flashCache = {}, silCache = {};
  function mk() { const c = document.createElement('canvas'); c.width = N; c.height = N; return c; }
  const Sprites = PTD.Sprites = {
    N: N,
    ids: function () { return Object.keys(D); },
    has: function (id) { return !!(D[id] || (PTD.SPRITE_SPECS && PTD.SPRITE_SPECS[id])); },
    get: function (id) {
      if (cache[id]) return cache[id];
      const c = mk(), x = c.getContext('2d'), px = build(D[id] || genOps(id) || D.rattata);
      for (let i = 0; i < px.length; i++) if (px[i]) { x.fillStyle = px[i]; x.fillRect(i % N, (i / N) | 0, 1, 1); }
      return (cache[id] = c);
    },
    /** 피격 시 하얗게 번쩍이는 버전 */
    flash: function (id) {
      if (flashCache[id]) return flashCache[id];
      const c = mk(), x = c.getContext('2d'); x.drawImage(Sprites.get(id), 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillRect(0, 0, N, N);
      return (flashCache[id] = c);
    },
    /** 도감에서 아직 못 본 포켓몬: 검은 실루엣 */
    silhouette: function (id) {
      if (silCache[id]) return silCache[id];
      const c = mk(), x = c.getContext('2d'); x.drawImage(Sprites.get(id), 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#1c1c28'; x.fillRect(0, 0, N, N);
      return (silCache[id] = c);
    },
    /** <canvas data-sp="id"> 엘리먼트에 스프라이트 그리기 (mode: 'sil' 이면 실루엣) */
    paint: function (el, id, mode) {
      try {
        el.width = N; el.height = N; const x = el.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, N, N);
        x.drawImage(mode === 'sil' ? Sprites.silhouette(id) : Sprites.get(id), 0, 0);
      } catch (e) { /* 스프라이트 오류가 화면 전체를 막지 않도록 */ }
    },
    paintAll: function (root) {
      (root || document).querySelectorAll('canvas[data-sp]').forEach(function (el) { Sprites.paint(el, el.getAttribute('data-sp'), el.getAttribute('data-mode')); });
    }
  };

  /* ---------- 8x8 / 9x9 픽셀 아이콘 ---------- */
  const ICONS = {
    coin: ['..aaaa..', '.abbbba.', 'abbccbba', 'abcbbcba', 'abcbbcba', 'abbccbba', '.abbbba.', '..aaaa..'],
    ticket: ['aaaaaaaa', 'abbbbbba', 'ab.cc.ba', 'abbccbba', 'abbccbba', 'ab.cc.ba', 'abbbbbba', 'aaaaaaaa'],
    gem: ['..aaaa..', '.abccba.', 'abccbbba', 'abbbbbba', '.abbbba.', '..abba..', '...aa...', '........'],
    heart: ['.aa..aa.', 'abbaabba', 'abbbbbba', 'abbbbbba', '.abbbba.', '..abba..', '...aa...', '........'],
    ball: ['..aaaa..', '.abbbba.', 'abbbbbba', 'aaaddaaa', 'acccddca', 'acccccca', '.acccca.', '..aaaa..'],
    star: ['...aa...', '...aa...', 'aabbbbaa', '.abbbba.', '..abba..', '.abbbba.', '.aba.aba', '........'],
    lock: ['..aaaa..', '.a....a.', '.a....a.', 'aaaaaaaa', 'abbbbbba', 'abbaabba', 'abbaabba', 'aaaaaaaa'],
    check: ['........', '......aa', '.....aba', 'a...aba.', 'aa.aba..', '.abba...', '..aa....', '........']
  };
  /* 이상한사탕: 16x16, 대각선으로 놓인 파란 포장 사탕 (코드로 생성) */
  ICONS.candy = (function () {
    const n = 16, g = []; for (let y = 0; y < n; y++) g.push(new Array(n).fill('.'));
    const K = Math.SQRT1_2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - 8, dy = y + 0.5 - 8, u = (dx - dy) * K, v = (dx + dy) * K; // u: 사탕 축(왼아래→오른위), v: 축에 수직
      const au = Math.abs(u), av = Math.abs(v); let c = '.';
      if ((u / 4.3) * (u / 4.3) + (v / 3.7) * (v / 3.7) <= 1) { // 몸통
        c = 'b'; if (v > 1.4 || u > 2.6) c = 'd'; if (v < -1.6 && u < 1.2) c = 'c'; if (u < -0.6 && u > -2.2 && v < -2.0 && v > -3.0) c = 'e';
        if (au < 0.5) c = (v < 0) ? 'c' : c; // 포장 이음선 느낌
      } else if (au > 3.6 && au <= 7.9 && av <= 1.0 + (au - 3.6) * 0.85 && !(au > 6.9 && av < 0.9)) { // 양쪽 매듭 (바깥으로 갈수록 넓어짐)
        c = (Math.floor(au * 1.4 + (v < 0 ? 0 : 1)) % 2) ? 'd' : 'b'; if (v < -0.4 && au < 6.4) c = 'c'; if (au > 6.8) c = 'f';
      }
      g[y][x] = c;
    }
    const o = g.map(function (r) { return r.slice(); });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (g[y][x] === '.') {
      if ((x > 0 && g[y][x - 1] !== '.') || (x < n - 1 && g[y][x + 1] !== '.') || (y > 0 && g[y - 1][x] !== '.') || (y < n - 1 && g[y + 1][x] !== '.')) o[y][x] = 'a';
    }
    return o.map(function (r) { return r.join(''); });
  })();
  const ICOL = {
    coin: { a: '#8a5a10', b: '#f8c828', c: '#fff0a0' }, ticket: { a: '#7a2a18', b: '#f06840', c: '#ffe0c0' },
    gem: { a: '#1a5a8a', b: '#40b8f0', c: '#c8f0ff' }, heart: { a: '#7a1830', b: '#f04870' },
    ball: { a: '#2a2438', b: '#e84040', c: '#f8f8f8', d: '#2a2438' }, star: { a: '#8a6a10', b: '#f8d838' },
    lock: { a: '#2a2438', b: '#8c8c94' }, candy: { a: '#1c2050', b: '#6c8ae6', c: '#a9c6ff', d: '#4562c4', e: '#e6f2ff', f: '#2f3f9c' }, check: { a: '#2a6a2a', b: '#58d058' }
  };
  Sprites.icon = function (name) {
    const rows = ICONS[name], cols = ICOL[name]; if (!rows) return '';
    const m = rows.length, c = document.createElement('canvas'); c.width = m; c.height = m; const x = c.getContext('2d');
    for (let y = 0; y < m; y++) for (let i = 0; i < m; i++) { const ch = rows[y].charAt(i); if (ch !== '.' && cols[ch]) { x.fillStyle = cols[ch]; x.fillRect(i, y, 1, 1); } }
    return c.toDataURL();
  };
  Sprites.initIcons = function () {
    let css = '';
    Object.keys(ICONS).forEach(function (n) { css += '.ico.' + n + '{background-image:url(' + Sprites.icon(n) + ')}\n'; });
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  };
})(typeof window !== 'undefined' ? window : globalThis);
