/* Made-up businesses at real street corners, kept in their own "Sample" location. Drive times and the first route line are real, saved from OpenStreetMap roads. */
(function () {
  'use strict';
  const E = window.Engine;
  // name, type, corner, lat, lng, hours, extra
  const B = [
    ['Barkside Vet', 'Vet', 'E 21st St & S Harvard Ave', 36.1335, -95.94, 'Mon-Fri 8am-6pm; Sat 8am-12pm; Sun closed'],
    ['Cherry Paw Grooming', 'Groomer', 'E 15th St & S Peoria Ave', 36.1407, -95.9755, 'Mon-Sat 9am-5pm; Sun closed'],
    ['Biscuit Barn Pet Supply', 'Pet store', 'E 31st St & S Yale Ave', 36.119, -95.9222, 'Daily 9am-8pm'],
    ['Eleventh Street Animal Clinic', 'Vet', 'E 11th St & S Lewis Ave', 36.1479, -95.958, 'Mon-Fri 7:30am-6pm; Sat-Sun closed'],
    ['Wagwell Daycare', 'Daycare', 'E 41st St & S Harvard Ave', 36.1045, -95.94, 'Mon-Fri 7am-6:30pm; Sat-Sun closed'],
    ['Tail Lights Dog Bar', 'Dog park', 'E 36th St & S Peoria Ave', 36.1117, -95.9755, ''],
    ['Snoutfield Vet', 'Vet', 'E 71st St & S Memorial Dr', 36.061, -95.8866, 'Mon-Fri 8am-5:30pm; Sat 8am-12pm; Sun closed'],
    ['Suds and Scruff', 'Groomer', 'E 81st St & S Yale Ave', 36.0465, -95.9222, 'Mon-Fri 9am-5pm; Sat 9am-3pm; Sun closed'],
    ['Longleash Kennels', 'Boarding', 'E 91st St & S Sheridan Rd', 36.0318, -95.9045, ''],
    ['Fetch Feed and Seed', 'Pet store', 'E 61st St & S Mingo Rd', 36.0755, -95.869, 'Mon-Sat 8am-7pm; Sun 11am-5pm'],
    ['Hundred and First Pet Clinic', 'Vet', 'E 101st St & S Memorial Dr', 36.0173, -95.8866, 'Mon-Fri 8am-6pm; Sat-Sun closed'],
    ['Kibble Corner', 'Pet store', 'E 91st St & S Garnett Rd', 36.0318, -95.851, 'Mon-Sat 9am-6pm; Sun closed'],
    ['Pawprint Animal Hospital', 'Vet', 'E 61st St & S Sheridan Rd', 36.0755, -95.9045, 'Mon-Fri 7:30am-6pm; Sat 8am-1pm; Sun closed'],
    ['Splashy Paws Dog Wash', 'Groomer', 'E 51st St & S Yale Ave', 36.09, -95.9222, 'Mon-Sat 10am-6pm; Sun closed'],
    ['No Dogs Leasing Office', 'Apartments', 'E 51st St & S Memorial Dr', 36.09, -95.8866, '', 'Asked us not to come back'],
    ['North Garnett Vet', 'Vet', 'E 86th St N & N Garnett Rd', 36.2785, -95.851, 'Mon-Fri 8am-5pm; Sat-Sun closed'],
    ['Redbarn Grooming', 'Groomer', 'E 96th St N & N 129th E Ave', 36.293, -95.8335, 'Mon-Fri 9am-4pm; Sat-Sun closed'],
    ['Good Boy Goods', 'Pet store', 'E 71st St & S 145th E Ave', 36.061, -95.8155, 'Daily 9am-9pm']
  ];
  const S0 = [[0,399,612,253,555,407,733,376,687,688,344,699,589,366,369],[438,0,327,301,270,290,490,790,813,973,672,1028,917,621,498],[591,340,0,454,233,481,309,943,966,1126,826,1181,1070,774,651],[288,206,419,0,362,275,492,639,600,823,522,877,767,470,284],[537,286,247,400,0,427,530,889,912,1072,771,1127,1016,720,597],[423,270,502,349,445,0,359,712,598,829,672,1026,917,507,272],[732,490,306,569,530,372,0,1001,880,1119,966,1187,1211,771,536],[399,773,986,627,929,683,964,0,332,348,277,378,466,263,454],[668,806,1019,684,962,605,886,357,0,251,584,428,600,400,369],[692,968,1181,822,1124,826,1107,343,288,0,570,247,370,398,597],[355,682,895,536,838,727,1008,241,572,572,0,491,380,268,476],[698,998,1211,852,1155,1015,1152,349,465,247,502,0,345,612,779],[635,888,1101,742,1044,965,1234,442,581,374,392,307,0,660,831],[366,621,834,475,778,495,776,242,344,353,236,570,617,0,244],[300,437,650,316,593,269,535,508,387,626,511,815,779,284,0]], M0 = [[0,6728,9948,4146,9221,4831,11157,4907,9217,9675,5753,13459,10850,4819,4829],[6897,0,3703,3794,2976,3352,5653,11753,10899,13821,12297,20004,17394,8949,6406],[10212,4181,0,7109,2405,6783,3245,15068,14213,17136,15612,23319,20709,12264,9721],[4188,3055,6275,0,5548,3238,5618,9044,8062,11112,9588,17295,14685,6241,3569],[9041,3010,2379,5939,0,5612,5628,13897,13043,15965,14442,22148,19539,11094,8550],[4866,3269,6490,4125,5763,0,3986,9790,8101,11362,11128,14576,16225,6529,3352],[10453,5653,3243,6509,5629,4069,0,14472,12782,16044,15853,18835,20950,10661,7484],[5240,11917,15137,9336,14410,9692,13838,0,4804,4847,3562,5184,6948,3356,6420],[9911,11131,14351,8985,13624,8155,12302,4901,0,3274,8039,6475,8054,5033,4884],[9702,13770,16990,11188,16263,11357,15503,4886,3608,0,8024,3226,4833,5022,8086],[4800,12809,16029,10227,15302,9694,13840,3264,7985,8028,0,9207,6597,3338,6408],[9708,20182,23402,17600,22675,14572,18368,4892,6849,3226,9324,0,4968,8248,11300],[11796,17407,20627,14826,19900,17215,20444,6523,9421,4832,6549,4518,0,9887,13335],[4884,8935,12155,6353,11428,6515,10661,3299,4828,4871,3206,8059,9803,0,3229],[5027,6247,9467,4101,8740,3216,8147,6810,5120,8382,6734,11595,15525,3532,0]];
  const C0 = '1134 1045 1136 1090 1096 1105 995 1157 972 1161 923 1148 897 1149 823 1176 813 1183 811 1189 776 1189 776 1199 786 1203 789 1196 781 1192 623 1252 600 1264 597 1274 596 1335 603 1335 603 1333 518 1333 502 1346 467 1391 465 1406 418 1405 418 1478 429 1478 429 1460 417 1459 417 1433 290 1433 290 1406 244 1406 243 1118 247 1116 330 1115 331 1043 602 1045 598 1043 597 898 956 899 957 608 1137 609 778 609 778 453 775 434 783 413 774 386 779 359 778 318 958 319 958 173 1136 173 1137 246 1141 249 1284 249 1380 265 1411 257 1413 246 1490 246 1490 319 1408 320 1413 367 1407 536 1406 713 1415 756 1136 754 1134 1045'.split(' ').map(Number);
  const start = { label: 'Sample office', address: 'E 41st St & S Memorial Dr, Tulsa, OK', lat: 36.1045, lng: -95.8866 }, k = p => p.lat.toFixed(5) + ',' + p.lng.toFixed(5);
  window.D100_SAMPLE = {
    load(S) {
      const old = S.get('spaces', 'sample'); if (old) { S.setPref('space', 'sample'); return; }
      let day = E.isoDate(new Date()); while (E.dow(day) === 0 || E.dow(day) === 6) day = E.addDays(day, 1);
      const pts = [start].concat(B.slice(0, 14).map(b => ({ lat: b[3], lng: b[4] }))), pairs = {};
      pts.forEach((a, i) => pts.forEach((b, j) => { if (i !== j) pairs[k(a) + '>' + k(b)] = [S0[i][j], M0[i][j]]; }));
      const path = []; for (let i = 0; i < C0.length; i += 2) path.push([C0[i] / 1e4 - 96, C0[i + 1] / 1e4 + 36]);
      window.Drive.seed({ pairs, paths: { [[0, 3, 1, 4, 2, 6, 5, 13, 7, 8, 9, 11, 12, 10, 0].map(i => k(pts[i])).join('|')]: path } });
      S.put('spaces', { id: 'sample', name: 'Sample', start, stay: 10, leave: '09:00', back: true }, true);
      B.forEach((b, i) => {
        const hours = E.parseHours(b[5]); if (i === 13) hours[E.DAYS[E.dow(day)]] = []; // one stop is always closed on the day shown
        S.put('biz', { id: 'sample-' + i, space: 'sample', name: b[0], type: b[1], address: b[2] + ', ' + (i > 14 && i < 17 ? 'Owasso' : i === 17 ? 'Broken Arrow' : 'Tulsa') + ', OK', lat: b[3], lng: b[4], hours, hoursSource: hours ? 'sample' : '', hoursChecked: '', phone: '', website: '', contact: '', notes: '', closedDates: [], avoid: !!b[6], avoidWhy: b[6] || '', stay: '' }, true);
      });
      const L = (id, name, a) => S.put('lists', { id: 'sample-' + id, space: 'sample', name, stops: a.map(i => 'sample-' + i) }, true);
      L('mid', 'Midtown', [0, 1, 2, 3, 4, 5]); L('south', 'South Tulsa', [6, 7, 8, 9, 10, 11, 12, 13, 14]); L('owa', 'Owasso', [15, 16]);
      S.put('runs', { id: 'sample_' + day + '_me', space: 'sample', date: day, who: 'me', by: '', lists: ['sample-mid', 'sample-south'], added: [], removed: [], force: [], order: [], sort: 'drive', marks: {}, leave: null, back: null, from: null, plan: '' }, true);
      const past = E.addDays(day, -6); // a little history so Visits and the board have something to show
      S.put('runs', { id: 'sample_' + past + '_me', space: 'sample', date: past, who: 'me', by: '', lists: ['sample-mid'], added: [], removed: [], force: [], order: [0, 1, 2, 3, 4, 5].map(i => 'sample-' + i), sort: 'drive', marks: { 'sample-0': { s: 'completed', at: null, n: 1 }, 'sample-1': { s: 'completed', at: null, n: 2 }, 'sample-2': { s: 'completed', at: null, n: 3 }, 'sample-3': { s: 'closed', at: null, n: 4 }, 'sample-4': { s: 'completed', at: null, n: 5 }, 'sample-5': { s: 'skipped', at: null, n: 6 } }, leave: null, back: null, from: null, plan: '' }, true);
      S.setPref('space', 'sample'); return day;
    }
  };
})();
