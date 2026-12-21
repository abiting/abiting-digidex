const LETTERS = ["A", "B", "I", "T", "I", "N", "G"];

// 官網 abiting.cc 的像素風 logo（配色改成深色主題可讀的淺色）
export default function AbitingLogo() {
  return (
    <a
      className="abi-pxl shrink-0"
      href="https://abiting.cc"
      target="_blank"
      rel="me noopener"
      aria-label="© ABITING 阿比丁的第二個家 首頁"
    >
      <span className="abi-pxl-row" aria-hidden>
        {LETTERS.map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </span>
      <span className="abi-pxl-sub" aria-hidden>
        <span className="abi-pxl-c">©</span>阿比丁的第二個家
      </span>
    </a>
  );
}
