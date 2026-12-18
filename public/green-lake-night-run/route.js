// A north-up local projection. Mile anchors are rounded to the walking itinerary.
// The same distance drives background cues, street labels, and position on the map.
const milesOut = 2.2,
  total = milesOut * 2;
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
const stops = [
  [0, "Northgate Station"],
  [0.2, "John Lewis Memorial Bridge"],
  [0.45, "College Way N"],
  [0.75, "N 95th St"],
  [0.81, "Wallingford Ave N"],
  [1.3, "N 85th St"],
  [1.66, "Green Lake Trail"],
  [milesOut, "East Green Lake Beach"],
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
function mapView(d, active, back) {
  let [x, y] = spot(d),
    path = itinerary.map((a) => a.slice(1).join(",")).join(" ");
  let route =
    itinerary
      .filter((a) => (back ? a[0] > d : a[0] < d))
      .sort((a, b) => (back ? b[0] - a[0] : a[0] - b[0]))
      .map((a) => a.slice(1).join(","))
      .join(" ") +
    " " +
    x +
    "," +
    y;
  let numbers = stops
    .map(([p], i) => {
      let [a, b] = spot(p);
      if (i === 0) a += 4;
      if (i === 3) a += 5;
      if (i === 4) a -= 5;
      return (
        '<circle cx="' +
        a +
        '" cy="' +
        b +
        '" r="10" fill="#58f3d8" stroke="#031633" stroke-width="2"/><text x="' +
        a +
        '" y="' +
        (b + 4.6) +
        '" font-size="13" text-anchor="middle" fill="#061438">' +
        (i + 1) +
        "</text>"
      );
    })
    .join("");
  return `<div class="mapbox"><svg viewBox="-50 52 300 481" role="img" aria-label="North-up map of the route over Interstate 5 to the northeast shore of Green Lake">
 <defs><pattern id="streets" width="26" height="25" patternUnits="userSpaceOnUse" x="8" y="10"><path d="M0 25V0H26" fill="none" stroke="#25335b" stroke-width="2"/></pattern></defs>
 <rect x="-50" y="-5" width="335" height="545" fill="url(#streets)"/>
 <path d="M77 142H124V230H77Z M60 324H94V376H60Z M-42 482L13 444L29 411L50 398L71 419L157 459L192 495L132 548H-50Z" fill="#10444c"/>
 <path d="M-42 473Q10 461 18 440T48 414Q56 413 66 433Q85 468 121 470T145 492Q139 511 107 523L103 538H-50Z" fill="#0d5687" stroke="#1489ae" stroke-width="2"/>
 <path d="M134 -10L132 87L137 158L139 317Q143 355 182 403L225 543 M-50 322H280 M-50 385H280 M-50 235H280 M-50 12H280 M-39 -10L-36 546" stroke="#33416a" stroke-width="7" fill="none"/>
 <path d="M134 -10L132 87L137 158L139 317Q143 355 182 403L225 543" stroke="#707cb1" stroke-width="1.4" fill="none"/>
 <g fill="#9aafe0" font-size="13"><text x="8" y="89">Northgate</text><text x="150" y="272">I-5</text><text x="87" y="342">N 85th St</text><text x="88" y="381">N 80th St</text><text x="-30" y="289">Licton</text><text x="-30" y="304">Springs</text><text x="0" y="492" fill="#70ebff" font-size="16">Green Lake</text><text x="-24" y="104">N</text><path d="M-19 72L-26 88L-19 84L-12 88Z" fill="#94accf"/></g>
 <polyline points="${path}" fill="none" stroke="#071136" stroke-width="9"/><polyline points="${path}" stroke-linejoin="round" fill="none" stroke="#5df6dd" stroke-width="5"/>
 ${active ? '<polyline points="' + route + '" fill="none" stroke="#ff9965" stroke-width="5"/>' : ""}${numbers}
 ${active ? '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#ff6e50" stroke="#fff" stroke-width="3"/>' : ""}</svg>
 <div><p><strong>${active ? (back ? "To Northgate" : "Outbound") + " · " + (back ? total - d : d).toFixed(2) + " mi" : total.toFixed(1) + " mi round trip"}</strong><br>${active ? locate(d) : milesOut.toFixed(1) + " mi each way"}</p>
 <ol>${stops.map(([, t], i) => "<li><b>" + (i + 1) + "</b>" + t + "</li>").join("")}</ol>
 <p style="margin-top:14px">Outbound via N 95th St. Return the same way. Map and distances are approximate.</p>
 <a href="${mapsURL}" target="_blank" rel="noopener noreferrer">View on Google Maps</a></div></div>`;
}

export { locate, mapView, milesOut, total };
