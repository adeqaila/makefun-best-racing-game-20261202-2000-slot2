// Keyboard driving: the playable half of DUSTLINE 33. Arrow keys / WASD
// drive the buggy — up / W is the throttle, down / S brakes, left / right
// steers. The sim fixes the race clock; the keys move the car inside it:
// throttle adds speed, braking sheds it, steering shifts the car across
// the track (and scrubs a little speed, like a real slide). The shot
// director ignores the keys and renders the sim's own state, so a
// screenshot is always the deterministic race, never a keypress.
export function createDrive() {
  const keys = new Set();
  const drive = {
    throttle: 0, // 0..1, how hard the pedal is down
    brake: 0, // 0..1
    steer: 0, // -1 (left) .. 1 (right)
    lateral: 0, // metres across the track, -14..14
    speedOffsetKmh: 0, // what the keys add to the sim's speed
  };
  const DOWN = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };
  function onKey(event, isDown) {
    const action = DOWN[event.code];
    if (action === undefined) return;
    event.preventDefault();
    if (isDown) keys.add(action);
    else keys.delete(action);
  }
  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));
  drive.tick = (dtS) => {
    drive.throttle = keys.has('up') ? 1 : 0;
    drive.brake = keys.has('down') ? 1 : 0;
    drive.steer = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    drive.speedOffsetKmh += drive.throttle * 28 * dtS;
    drive.speedOffsetKmh -= drive.brake * 46 * dtS;
    drive.speedOffsetKmh -= drive.speedOffsetKmh * 0.35 * dtS;
    drive.speedOffsetKmh = Math.max(-30, Math.min(24, drive.speedOffsetKmh));
    drive.lateral += drive.steer * 9 * dtS;
    drive.lateral = Math.max(-14, Math.min(14, drive.lateral));
  };
  drive.speedKmh = (baseKmh) => Math.max(0, Math.round(baseKmh + drive.speedOffsetKmh));
  return drive;
}
