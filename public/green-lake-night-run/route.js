// A north-up local projection. Mile anchors are rounded to the walking itinerary.
// The same distance drives background cues, street labels, and position on the map.
const approach = 2.2,
  milesOut = 5,
  total = 8.2;
const itinerary = [
  [0, 157, 116],
  [0.025, 157, 120],
  [0.045, 154, 116],
  [0.075, 146, 116],
  [0.13, 146, 136],
  [0.2, 127, 137],
  [0.285, 106, 139],
  [0.375, 88, 135],
  [0.45, 74, 135],
  [0.75, 74, 198],
  [0.81, 60, 198],
  [0.96, 60, 234],
  [1.06, 60, 258],
  [1.3, 60, 322],
  [1.45, 60, 360],
  [1.55, 60, 385],
  [1.62, 56, 401],
  [1.66, 55, 410],
  [1.71, 64, 420],
  [1.8, 78, 440],
  [1.89, 96, 456],
  [1.96, 113, 464],
  [2.04, 135, 467],
  [2.1, 144, 469],
  [2.16, 152, 481],
  [2.18, 153, 493],
  [2.2, 156, 487],
];
const locations = [
  [0, "Northgate Station"],
  [0.07, "John Lewis Memorial Bridge"],
  [0.43, "N 100th St"],
  [0.45, "College Way N"],
  [0.75, "N 95th St"],
  [0.81, "Wallingford Ave N"],
  [1.28, "Wallingford Ave N · N 85th St"],
  [1.36, "Wallingford Ave N"],
  [1.63, "Green Lake Trail"],
  [2.11, "East Green Lake Beach"],
];
// Clockwise around the 2.8-mile inner path, then east to Roosevelt.
// Points are offsets from East Beach, in miles. Only the last leg varies.
const lap = [
  [0.12, 131, 507],
  [0.22, 115, 534],
  [0.35, 92, 559],
  [0.43, 76, 583],
  [0.58, 43, 611],
  [0.73, 8, 625],
  [0.81, -17, 627],
  [0.94, -38, 594],
  [1.08, -61, 561],
  [1.22, -51, 534],
  [1.37, -44, 494],
  [1.5, -36, 472],
  [1.61, -9, 461],
  [1.73, 9, 451],
  [1.85, 20, 418],
  [1.94, 38, 401],
  [2, 55, 405],
  [2.08, 66, 425],
  [2.19, 78, 444],
  [2.3, 92, 456],
  [2.42, 113, 464],
  [2.56, 135, 467],
  [2.68, 149, 474],
  [2.8, 156, 487],
];
const climb = [
  [0.09, 172, 488],
  [0.19, 189, 502],
  [0.49, 228, 556],
  [0.8, 301, 556],
  [1.02, 301, 501],
  [1.1, 281, 501],
  [1.3, 281, 447],
  [1.56, 280, 384],
  [1.82, 280, 322],
  [2.01, 280, 294],
  [2.17, 281, 267],
  [2.27, 281, 234],
  [2.55, 216, 234],
  ...[
    [2.95, 216, 135],
    [3.15, 161, 135],
    [3.2, 157, 116],
  ],
];
itinerary.push(
  ...lap.map(([p, x, y]) => [approach + p, x, y]),
  ...climb.map(([p, x, y]) => [milesOut + p, x, y]),
);
const stages = [
  [0.06, "Green Lake Trail"],
  [0.42, "Southeast shore"],
  [0.72, "Aqua Theater"],
  [1, "West Green Lake Way N"],
  [1.34, "West Beach"],
  [1.71, "Northwest shore"],
  [2, "North shore"],
  [2.42, "Northeast shore"],
  [2.75, "East Green Lake Beach"],
];
const returning = [
  [0.12, "East Green Lake Way N"],
  [0.19, "NE Ravenna Blvd"],
  [0.49, "NE 65th St"],
  [0.78, "Roosevelt Station"],
  [0.87, "12th Ave NE"],
  [1.02, "NE 70th St"],
  [1.1, "Roosevelt Way NE"],
  [1.52, "Maple Leaf"],
  [1.68, "Maple Leaf Reservoir Park"],
  [2, "Cloud City Coffee"],
  [2.12, "Maple Leaf Hardware"],
  [2.27, "NE 92nd St"],
  [2.55, "5th Ave NE"],
  ...[
    [2.95, "NE 100th St"],
    [3.14, "Northgate Station"],
  ],
];
locations.push(
  ...stages.map(([p, l]) => [approach + p, l]),
  ...returning.map(([p, l]) => [milesOut + p, l]),
);
const stops = [
  [0, locations[0][1]],
  [0.2, "John Lewis Bridge"],
  [0.54, "College Way N"],
  [approach - 0.88, "Wallingford Ave N"],
  [approach, "East Beach"],
  [approach + 0.73, "Aqua Theater"],
  [approach + 1.34, "West Beach"],
  [milesOut + 0.8, "Roosevelt Station"],
  [milesOut + 1.79, "Maple Leaf"],
  [milesOut + 2.27, "NE 92nd St"],
];
// Samples interpolate the walking profile. Amplify the grade only on screen.
const profile = [
  [0, 252],
  ...[
    [0.17, 261],
    [0.45, 254],
    [0.75, 260],
    [1.28, 222],
  ],
  [approach - 0.54, 169],
  [approach, 163],
  [milesOut, 163],
  [milesOut + 0.47, 163],
  [milesOut + 0.76, 193],
  [milesOut + 1, 251],
  [milesOut + 1.08, 239],
  [milesOut + 1.96, 448],
  [milesOut + 2.23, 459],
  [milesOut + 2.32, 445],
  [milesOut + 2.55, 399],
  [total - 0.28, 286],
  [total, 252],
];
function elevation(d) {
  const i = profile.findIndex(([p]) => p > d);
  if (i < 1) return profile[0][1];
  const [a, h] = profile[i - 1],
    [b, k] = profile[i];
  return h + ((k - h) * (d - a)) / (b - a);
}
function routeGrade(d) {
  const diff =
    elevation(Math.max(0, d - 0.09)) - elevation(Math.min(d + 0.09, total));
  return (
    Math.max(-0.117, Math.min(0.117, diff * 0.0029)) *
    Math.min(1, (total - d) * 12)
  );
}
function legName(d) {
  return d < approach
    ? "To Green Lake"
    : d < milesOut
      ? "Lake loop"
      : "To Northgate";
}
function locate(d) {
  return locations.filter((a) => a[0] <= d).at(-1)[1];
}
function spot(d) {
  let i = itinerary.findIndex((p, j) => j && d <= p[0]);
  if (i < 1) i = itinerary.length - 1;
  let a = itinerary[i - 1],
    b = itinerary[i],
    t = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0])));
  return [a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
}
const mapsURL =
  "https://www.google.com/maps/dir/?api=1&origin=Northgate+Station,+Seattle,+WA&destination=Green+Lake+Park,+Seattle,+WA&travelmode=walking&waypoints=College+Way+N+%26+N+100th+St,+Seattle,+WA%7CWallingford+Ave+N+%26+N+85th+St,+Seattle,+WA";
const returnURL =
  "https://www.google.com/maps/dir/?api=1&origin=Green+Lake+Park,+Seattle,+WA&destination=Northgate+Station,+Seattle,+WA&travelmode=walking&waypoints=Roosevelt+Station,+Seattle,+WA%7CCloud+City+Coffee,+Seattle,+WA%7CRoosevelt+Way+NE+%26+NE+92nd+St,+Seattle,+WA";
function mapView(d, active) {
  const [x, y] = spot(d),
    points = (list) => list.map((a) => a.slice(1).join(",")).join(" "),
    path = points(itinerary);
  const route = points(itinerary.filter((a) => a[0] < d)) + " " + x + "," + y;
  const numbers = stops
    .map(([p], i) => {
      let [a, b] = spot(p);
      return (
        '<circle cx="' +
        a +
        '" cy="' +
        b +
        '" r="14" fill="#58f3d8" stroke="#031633" stroke-width="2"/><text x="' +
        a +
        '" y="' +
        (b + 6) +
        '" font-size="18" text-anchor="middle" fill="#061438">' +
        (i + 1) +
        "</text>"
      );
    })
    .join("");
  const track = profile
    .map(([p, z]) => (p / total) * 385 + "," + (53 - (z - 155) * 0.15))
    .join(" ");
  return `<div class="mapbox"><svg viewBox="-85 0 420 720" role="img" aria-label="North-up route across I-5, around Green Lake and back through Roosevelt and Maple Leaf">
 <defs><pattern id="streets" width="26" height="25" patternUnits="userSpaceOnUse" x="8" y="10"><path d="M0 25V0H26" fill="none" stroke="#25335b" stroke-width="2"/></pattern></defs>
 <rect x="-85" width="420" height="644" fill="url(#streets)"/>
 <path d="M77 142H124V230H77Z M60 324H94V376H60Z M282 306H325V357H282Z" fill="#155151"/>
 <path d="M134 0L132 87L137 158L139 317Q143 355 182 403Q251 478 228 578L208 645 M-80 322H335 M-80 385H335 M-80 235H335 M-80 12H335 M-34 0L-34 417L-68 570" stroke="#384976" stroke-width="7" fill="none"/>
 <polygon points="${points(lap)}" fill="#126894" stroke="#299fd1" stroke-width="8"/>
 <g fill="#b2c9ed" font-size="17"><text x="-6" y="83">Northgate</text><text x="150" y="277">I-5</text><text x="86" y="343">N 85th St</text><text x="87" y="377">N 80th St</text><text x="-64" y="191">Licton</text><text x="-64" y="212">Springs</text><text x="4" y="512" fill="#bcfaff">Green</text><text x="7" y="533" fill="#bcfaff">Lake</text><text x="-62" y="65">N</text><path d="M-56 21L-65 45L-56 38L-47 45Z" fill="#94accf"/></g>
 <polyline points="${path}" fill="none" stroke="#071136" stroke-width="12"/><polyline points="${path}" stroke-linejoin="round" fill="none" stroke="#5df6dd" stroke-width="7"/>
 ${active ? '<polyline points="' + route + '" fill="none" stroke="#ff9965" stroke-width="7"/>' : ""}${numbers}
 ${active ? '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#ff6e50" stroke="#fff" stroke-width="4"/>' : ""}
 <g transform="translate(-68,656)"><polygon points="0,55 ${track} 385,55" fill="#1a3c63"/><polyline points="${track}" fill="none" stroke="#68ecda" stroke-width="3"/><text x="3" y="15" font-size="16" fill="#b8d9fb">Elevation · ~459 ft peak</text>${active ? '<circle r="6" fill="#ff9364" cx="' + (d / total) * 385 + '" cy="' + (53 - (elevation(d) - 155) * 0.15) + '"/>' : ""}</g></svg>
 <div><p><strong>${active ? legName(d) + " · " + d.toFixed(2) + " mi" : total.toFixed(1) + " mi round trip"}</strong><br>${active ? locate(d) + " · ~" + Math.round(elevation(d)) + " ft" : "East Beach → full lake loop → Roosevelt"}</p>
 <ol>${stops.map(([, t], i) => "<li><b>" + (i + 1) + "</b>" + t + "</li>").join("")}</ol>
 <p style="margin-top:12px">${approach} mi out · 2.8 mi loop · ${(total - milesOut).toFixed(1)} mi back. Approximate route and elevations.</p>
 <a href="${mapsURL}" target="_blank" rel="noopener noreferrer">Google Maps · Out</a> &nbsp; <a href="${returnURL}" target="_blank" rel="noopener noreferrer">Return</a></div></div>`;
}

export {
  approach,
  itinerary,
  lap,
  legName,
  locate,
  mapView,
  milesOut,
  returning,
  routeGrade,
  spot,
  stages,
  total,
};
