export type PhotoFrame = { x: number; y: number; fit: "cover" | "contain" };

// The fragment stores framing beside the existing URL without changing the storage object.
export function readFrame(value: string) {
  const match = /#frame=(\d{1,3}),(\d{1,3}),(cover|contain)$/.exec(value);
  const frame: PhotoFrame = match ? {
    x: Math.min(100, Number(match[1])),
    y: Math.min(100, Number(match[2])),
    fit: match[3] === "contain" ? "contain" : "cover",
  } : { x: 50, y: 50, fit: "cover" };
  return { src: match ? value.slice(0, match.index) : value, frame };
}

export function frameUrl(value: string, frame: PhotoFrame) {
  return readFrame(value).src + "#frame=" + [Math.round(frame.x), Math.round(frame.y), frame.fit].join(",");
}

export function position(frame: PhotoFrame) {
  return frame.x + "% " + frame.y + "%";
}
