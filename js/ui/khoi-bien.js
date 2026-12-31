// Khối "Biên lợi nhuận phải đạt" — CHỈ tab Tính lợi nhuận chế độ TikTok. Chỉ để tham chiếu, không ảnh hưởng bảng phí.
// Lưu dùng chung cả shop ở sheet BIEN_LOI_NHUAN (admin + tài khoản tiktok sửa; ctv chỉ xem); phần đang sửa dở
// giữ tạm trên máy (localStorage) để lỡ tải lại trang không mất.
import { h, thayNoiDung, xacNhan, veGiu } from './dom.js';
import { oSo } from './o-so.js';
import { thongBao } from './thong-bao.js';
import * as kho from '../data/kho.js';
import { BIEN_MAC_DINH, tuBanGhi, sangBanGhi, loiBien, tuCua } from '../core/bien-loi-nhuan.js';
import { dinhDangTien } from '../core/so.js';

const KHOA_NHAP = 'bggl.bien.nhap.v1';     // bảng đang sửa dở (chưa Lưu)
const KHOA_THU_GON = 'bggl.bien.thugon.v1'; // khối đang thu gọn

let el = null;
let nhap = null;        // danh sách mức đang sửa (null = không sửa, dùng bảng đã lưu)
let khiDoi = () => {};  // báo tab vẽ lại cột Giá cần đạt
let dangLuu = false;

const coSua = () => kho.coQuyenSuaPhi('tiktok');
const daLuu = () => tuBanGhi(kho.duLieu().BIEN_LOI_NHUAN);
const coTrenSheets = () => (kho.duLieu().BIEN_LOI_NHUAN || []).length > 0;
const banSao = (ds) => ds.map((m) => ({ ...m }));

/** Bảng đang dùng để tính Giá cần đạt: bảng đang sửa (nếu hợp lệ), không thì bảng đã lưu. */
export function bienDangDung() {
  return nhap && !loiBien(nhap).length ? nhap : daLuu();
}

/** Phần tử khối (tạo 1 lần, giữ nguyên giữa các lần tab vẽ lại để không mất ô đang gõ). */
export function khoiBien(baoDoi) {
  khiDoi = baoDoi || khiDoi;
  if (!el) {
    try { nhap = JSON.parse(localStorage.getItem(KHOA_NHAP) || 'null'); } catch { nhap = null; }
    if (nhap && !Array.isArray(nhap)) nhap = null;
    el = h('aside', { class: 'the khoi-bien', 'aria-labelledby': 'bien-tieu-de' });
    let thuGon = false;
    try { thuGon = localStorage.getItem(KHOA_THU_GON) === '1'; } catch { /* bỏ qua */ }
    el.classList.toggle('thu-gon', thuGon);
    kho.dangKy((_, ct) => { if (ct.duLieuDoi && !el.contains(document.activeElement)) ve(); });
    ve();
  }
  return el;
}

function veLai() { veGiu(el, ve); }

function luuNhap() {
  try { if (nhap) localStorage.setItem(KHOA_NHAP, JSON.stringify(nhap)); else localStorage.removeItem(KHOA_NHAP); } catch { /* bỏ qua */ }
}

/** Sửa bảng: chép bảng đã lưu ra bản đang sửa (lần đầu), áp thay đổi, vẽ lại khối, báo tab. */
function sua(fn) {
  if (!nhap) nhap = banSao(daLuu());
  fn(nhap);
  nhap[nhap.length - 1].den = null;
  luuNhap();
  veLai();
  khiDoi();
}

function ve() {
  const thuGon = el.classList.contains('thu-gon');
  const nutThuGon = h('button', {
    class: 'nut-icon nut-thu-gon', type: 'button', 'aria-expanded': String(!thuGon),
    title: thuGon ? 'Mở khối Biên lợi nhuận' : 'Thu gọn', 'aria-label': thuGon ? 'Mở khối Biên lợi nhuận phải đạt' : 'Thu gọn khối Biên lợi nhuận phải đạt',
    onclick: () => {
      el.classList.toggle('thu-gon');
      try { localStorage.setItem(KHOA_THU_GON, el.classList.contains('thu-gon') ? '1' : '0'); } catch { /* bỏ qua */ }
      ve();
    },
  }, thuGon ? '‹' : '›');
  if (thuGon) { thayNoiDung(el, nutThuGon, h('span', { class: 'chu-doc' }, 'Biên lợi nhuận')); return; }

  const ds = nhap || daLuu();
  const loi = nhap ? loiBien(nhap) : [];
  const loiO = (i, t) => loi.find((x) => x.i === i && x.truong === t)?.loi || null;
  const duocSua = coSua();
  const oPhanTram = (m, i, t, nhan) => oSo({
    giaTri: m[t], kieu: 'phantram', choPhepTrong: false, disabled: !duocSua,
    kiemTra: (so) => (so < 0 || so >= 100 ? 'Phải từ 0 đến dưới 100%' : null),
    class: ['o-nhap o-nhap-so o-bien', loiO(i, t) && 'o-loi'], title: loiO(i, t) || null,
    'aria-label': `${nhan} mức ${i + 1}`, 'data-o': `bien:${i}:${t}`,
    khiLuu: (so) => sua((d) => { d[i][t] = so; }),
  });
  const oMoc = (m, i) => oSo({
    giaTri: m.den, kieu: 'tien', choPhepTrong: false, disabled: !duocSua,
    class: ['o-nhap o-nhap-so o-bien o-bien-moc', loiO(i, 'den') && 'o-loi'], title: loiO(i, 'den') || null,
    'aria-label': `Mốc giá trên mức ${i + 1}`, 'data-o': `bien:${i}:den`,
    khiLuu: (so) => sua((d) => { d[i].den = so; }),
  });
  const oGia = (m, i) => {
    const cuoi = i === ds.length - 1;
    if (cuoi) return i === 0 ? 'Mọi giá' : h('span', null, `Từ ${dinhDangTien(tuCua(ds, i))} trở lên`);
    return h('span', { class: 'gia-bien' }, i === 0 ? 'Dưới ' : `${dinhDangTien(tuCua(ds, i))} – dưới `, oMoc(m, i));
  };
  const xoaMuc = (i) => sua((d) => { d.splice(i, 1); });
  const themMuc = () => sua((d) => {
    const cuoi = d[d.length - 1];
    const tu = tuCua(d, d.length - 1);
    cuoi.den = tu > 0 ? tu * 2 : 100000;
    d.push({ den: null, khong_qc: cuoi.khong_qc, co_qc: cuoi.co_qc });
  });

  const trangThai = nhap ? h('span', { class: 'nhan-nho nhan-vang' }, 'chưa lưu')
    : coTrenSheets() ? h('span', { class: 'nhan-nho nhan-xanh' }, '✓ Đã lưu') : h('span', { class: 'nhan-nho nhan-tim' }, 'mặc định');

  thayNoiDung(el,
    h('div', { class: 'khoi-bien-dau' },
      h('div', null,
        h('h3', { id: 'bien-tieu-de' }, 'Biên lợi nhuận phải đạt', trangThai),
        h('p', { class: 'chu-nhat' }, 'Chỉ để tham chiếu, không ảnh hưởng bảng phí')),
      nutThuGon),
    h('table', { class: 'bang bang-bien' },
      h('colgroup', null, h('col', { class: 'cot-gia-bien' }), h('col', { class: 'cot-pt-bien' }), h('col', { class: 'cot-pt-bien' }),
        duocSua ? h('col', { class: 'cot-xoa-bien' }) : null),
      h('thead', null, h('tr', null,
        h('th', { scope: 'col' }, 'Giá bán'),
        h('th', { scope: 'col', class: 'so' }, '% phải đạt (không QC)'),
        h('th', { scope: 'col', class: 'so' }, '% phải đạt (có QC)'),
        duocSua ? h('th', null, h('span', { class: 'an-chu' }, 'Xóa')) : null)),
      h('tbody', null, ds.map((m, i) => h('tr', null,
        h('td', { class: 'o-gia-bien' }, oGia(m, i)),
        h('td', { class: 'so' }, oPhanTram(m, i, 'khong_qc', '% phải đạt không QC')),
        h('td', { class: 'so' }, oPhanTram(m, i, 'co_qc', '% phải đạt có QC')),
        duocSua ? h('td', null, h('button', {
          class: 'nut-icon', type: 'button', title: 'Xóa mức này', 'aria-label': `Xóa mức ${i + 1}`,
          disabled: ds.length <= 1, onclick: () => xoaMuc(i),
        }, '×')) : null)))),
    loi.length ? h('div', { class: 'canh-bao canh-bao-do' }, loi.map((x) => h('div', null, `Mức ${x.i + 1}: ${x.loi}`))) : null,
    duocSua ? [
      h('button', { class: 'nut nut-nho', type: 'button', onclick: themMuc }, '+ Thêm mức'),
      h('div', { class: 'hang-nut khoi-bien-chan' },
        h('button', { class: 'nut nut-nho', type: 'button', onclick: datLaiMacDinh }, 'Đặt lại mặc định'),
        h('button', { class: 'nut nut-chinh nut-luu-bien', type: 'button', disabled: !nhap || loi.length > 0 || dangLuu, onclick: luu }, dangLuu ? 'Đang lưu…' : '💾 Lưu')),
    ] : h('p', { class: 'goi-y' }, 'Chỉ xem — admin hoặc tài khoản tiktok mới sửa được.'));
}

async function datLaiMacDinh() {
  if (!(await xacNhan('Đặt lại 4 mức mặc định? Bấm "💾 Lưu" sau đó để áp dụng cho cả shop.', { nutDongY: 'Đặt lại' }))) return;
  nhap = banSao(BIEN_MAC_DINH);
  luuNhap();
  veLai();
  khiDoi();
}

async function luu() {
  if (!nhap || loiBien(nhap).length) return;
  dangLuu = true;
  veLai();
  try {
    const moi = sangBanGhi(nhap);
    await kho.ghi('BIEN_LOI_NHUAN', moi);
    const thua = (kho.duLieu().BIEN_LOI_NHUAN || []).filter((b) => b.thu_tu > moi.length).map((b) => ({ thu_tu: b.thu_tu }));
    if (thua.length) await kho.xoa('BIEN_LOI_NHUAN', thua);
    nhap = null;
    luuNhap();
    thongBao('Đã lưu Biên lợi nhuận phải đạt (dùng chung cả shop).');
  } catch (e) {
    thongBao(`CHƯA lưu được: ${e.message}`, 'loi');
  } finally {
    dangLuu = false;
    veLai();
    khiDoi();
  }
}
