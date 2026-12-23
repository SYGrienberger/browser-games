// Een icoon dat links en rechts gelijk is: schrijf alleen de linkerhelft met de middelste kolom.
export const half = (...rijen) => rijen.map((r) => r + [...r].reverse().slice(1).join(""));
