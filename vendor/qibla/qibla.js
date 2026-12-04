/*! Qibla math: JS port of qiblaAngle / distanceKm from @acamarata/qibla v1.3.0
 *  https://github.com/acamarata/qibla  (commit 94e12fe787f4b2f7b05673cd693243e20165049b)
 *  Copyright (c) 2026 Aric Camarata, MIT License (see LICENSE in this folder).
 *  Telemetry import removed; nothing is sent over the network. */
(function (g) {
  var DEG = Math.PI / 180, KAABA_LAT = 21.422511, KAABA_LNG = 39.82615, R = 6371;
  function chk(lat, lng) {
    if (!(lat >= -90 && lat <= 90)) throw new RangeError('lat');
    if (!(lng >= -180 && lng <= 180)) throw new RangeError('lng');
  }
  function qiblaAngle(lat, lng) {
    chk(lat, lng);
    var p1 = lat * DEG, l1 = lng * DEG, p2 = KAABA_LAT * DEG, l2 = KAABA_LNG * DEG;
    var y = Math.sin(l2 - l1) * Math.cos(p2);
    var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(l2 - l1);
    return (Math.atan2(y, x) / DEG + 360) % 360;
  }
  function distanceKm(a1, o1, a2, o2) {
    var dLat = (a2 - a1) * DEG, dLng = (o2 - o1) * DEG;
    var a = Math.sin(dLat / 2) ** 2 + Math.cos(a1 * DEG) * Math.cos(a2 * DEG) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  g.Qibla = { qiblaAngle: qiblaAngle, distanceKm: distanceKm, KAABA: [KAABA_LAT, KAABA_LNG] };
})(window);
