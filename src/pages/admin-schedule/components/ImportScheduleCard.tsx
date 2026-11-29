import type { ChangeEvent, RefObject } from 'react';
import type { ImportRow } from '../types';

interface ImportScheduleCardProps {
  semesterId: number | '';
  rows: ImportRow[];
  importing: boolean;
  message: string;
  fileName: string;
  fileRef: RefObject<HTMLInputElement | null>;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDownloadTemplate: () => void;
  onChooseFile: () => void;
  onSubmit: () => void;
}

const ImportScheduleCard = ({ semesterId, rows, importing, message, fileName, fileRef, onFileChange, onDownloadTemplate, onChooseFile, onSubmit }: ImportScheduleCardProps) => (
  <div className="card glass import-card">
    <div className="flex-between import-card-heading">
      <div><strong>Nhập lịch sinh viên từ CSV</strong><p>Mỗi dòng là một sinh viên trong một lớp môn. Các dòng cùng mã môn, mã lớp và khung giờ được gom chung.</p></div>
      <button type="button" className="btn-secondary" onClick={onDownloadTemplate}>Tải file mẫu</button>
    </div>
    <div className="import-controls">
      <input ref={fileRef} hidden type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" onChange={onFileChange} />
      <button type="button" className="btn-secondary" disabled={!semesterId || importing} onClick={onChooseFile}>Chọn file lịch</button>
      <span>{fileName || 'Chưa chọn file CSV/TSV'}</span>
      <button type="button" className="btn-primary btn-fit" disabled={!semesterId || rows.length === 0 || importing} onClick={onSubmit}>{importing ? 'Đang nhập…' : `Nhập ${rows.length || ''} dòng`}</button>
    </div>
    <small className="member-hint import-hint">Cột bắt buộc: studentCode, subjectCode, title, classCode, startDate (YYYY-MM-DD, ngày học đầu tiên), startTime, endTime. Lịch nhập dùng tuần học kỳ; có thể sửa từng môn sau khi nhập để chọn tuần riêng. Có thể thêm location, session và teacherEmail.</small>
    {message && <p className="import-message">{message}</p>}
    {rows.length > 0 && <div className="table-container import-preview"><table><thead><tr><th>Mã SV</th><th>Mã môn</th><th>Tên môn</th><th>Lớp</th><th>Ngày</th><th>Giờ</th></tr></thead><tbody>{rows.slice(0, 5).map((row, index) => <tr key={`${row.studentCode}-${row.subjectCode}-${index}`}><td>{row.studentCode}</td><td>{row.subjectCode}</td><td>{row.title}</td><td>{row.classCode}</td><td>{row.startDate}</td><td>{row.startTime}–{row.endTime}</td></tr>)}</tbody></table>{rows.length > 5 && <small>Hiển thị 5/{rows.length} dòng.</small>}</div>}
  </div>
);

export default ImportScheduleCard;
