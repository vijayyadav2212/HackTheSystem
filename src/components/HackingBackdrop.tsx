const streams = [
  { left: 3, duration: 24, delay: 4, bits: '010110100101011001101001' },
  { left: 13, duration: 29, delay: 17, bits: '101001011010010110100101' },
  { left: 23, duration: 26, delay: 10, bits: '001101010110100101101001' },
  { left: 33, duration: 32, delay: 23, bits: '110010100101101001011010' },
  { left: 43, duration: 27, delay: 7, bits: '010011101001011010010110' },
  { left: 53, duration: 30, delay: 19, bits: '101101001011010010110100' },
  { left: 63, duration: 25, delay: 13, bits: '001011010010110100101101' },
  { left: 73, duration: 33, delay: 2, bits: '110100101101001011010010' },
  { left: 83, duration: 28, delay: 21, bits: '011010010110100101101001' },
  { left: 93, duration: 31, delay: 15, bits: '100101101001011010010110' },
];

export default function HackingBackdrop() {
  return (
    <div className="hacking-backdrop" aria-hidden="true">
      <svg className="hacking-network" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <path d="M-20 170h170v120h130l45-45h150M-20 570h180V450h130l45 45h165M1220 190h-180v115H900l-45-45H710M1220 590h-190V455H900l-45 45H710" />
        <path d="M80 80v80h150v90M1120 80v90H980v85M75 730v-90h170v-95M1130 730v-95H980v-95" />
        <circle cx="150" cy="170" r="3" />
        <circle cx="475" cy="245" r="3" />
        <circle cx="1035" cy="190" r="3" />
        <circle cx="865" cy="500" r="3" />
        <circle cx="245" cy="545" r="3" />
        <circle cx="980" cy="540" r="3" />
      </svg>
      {streams.map(stream => (
        <div
          key={stream.left}
          className="hacking-code-stream"
          style={{
            left: `${stream.left}%`,
            animationDuration: `${stream.duration}s`,
            animationDelay: `-${stream.delay}s`,
          }}
        >
          {stream.bits.match(/.{2}/g)?.map((bits, index) => <span key={index}>{bits}</span>)}
        </div>
      ))}
      <div className="hacking-scanline" />
    </div>
  );
}
