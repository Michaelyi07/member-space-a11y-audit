import { useRef, useState } from 'react';
import { Button, Dialog, DatePicker, Upload, MessagePlugin } from 'tdesign-react';

/**
 * Compatibility self-check zone embedded on every page so the UAT harness can
 * exercise the seven check items (布局/表单输入/拖拽/弹窗/文件上传与下载/日期选择/⌘K 命令面板)
 * uniformly on all 15 pages. All data is fictional.
 */
export default function CheckZone({ page }: { page: string }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfirmed, setModalConfirmed] = useState(false);
  const [dateValue, setDateValue] = useState('');
  const [formResult, setFormResult] = useState('');
  const [downloadStatus, setDownloadStatus] = useState('待下载');
  const [uploadName, setUploadName] = useState('');
  const [items, setItems] = useState(['待办一（可拖拽）', '待办二（可拖拽）', '待办三（可拖拽）']);
  const dragIdx = useRef<number>(-1);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const name = String(fd.get('name') || '');
    const kind = String(fd.get('kind') || '');
    const note = String(fd.get('note') || '');
    if (!name || !kind) {
      setFormResult(`校验失败：${!name ? '名称' : ''}${!name && !kind ? '与' : ''}${!kind ? '类型' : ''}必填`);
      return;
    }
    setFormResult(`提交成功：${name} / ${kind} / ${note || '（无备注）'}`);
  };

  const onDragStart = (e: React.DragEvent) => {
    dragIdx.current = Number((e.currentTarget as HTMLElement).dataset.idx);
    if (e.dataTransfer) e.dataTransfer.setData('text/plain', String(dragIdx.current));
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  };
  const onDragOver = (e: React.DragEvent) => e.preventDefault();
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const target = Number((e.currentTarget as HTMLElement).dataset.idx);
    if (Number.isNaN(target) || dragIdx.current < 0 || dragIdx.current === target) return;
    const next = [...items];
    const [moved] = next.splice(dragIdx.current, 1);
    next.splice(target, 0, moved);
    setItems(next);
    dragIdx.current = -1;
  };

  const onDownload = () => {
    try {
      const blob = new Blob([`UAT sample export for ${page}\nfictional data\n`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `uat-sample-${page}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      (window as any).__uatDownloadDone = true;
      setDownloadStatus('已触发下载（uat-sample.txt）');
    } catch (err) {
      setDownloadStatus(`下载失败：${String(err)}`);
    }
  };

  return (
    <section className="card check-zone" data-t="check-zone">
      <h3 className="card-title">兼容性组件自检区</h3>
      <div className="check-grid">
        <div className="check-block">
          <h4>表单输入</h4>
          <form onSubmit={onSubmit} data-t="uat-form">
            <input name="name" placeholder="名称（必填）" data-t="form-name" />
            <select name="kind" data-t="form-select" defaultValue="">
              <option value="" disabled>类型（必填）</option>
              <option value="场地">场地</option>
              <option value="会籍">会籍</option>
              <option value="活动">活动</option>
            </select>
            <textarea name="note" placeholder="备注（选填）" rows={2} data-t="form-note" />
            <button type="submit" data-t="form-submit">提交表单</button>
          </form>
          <p className="check-result" data-t="form-result">{formResult || '（尚未提交）'}</p>
        </div>

        <div className="check-block">
          <h4>日期选择</h4>
          <DatePicker
            value={dateValue}
            onChange={(v: any) => setDateValue(Array.isArray(v) ? String(v[0] ?? '') : String(v ?? ''))}
            clearable
            placeholder="选择日期"
          />
          <p className="check-result" data-t="date-value">{dateValue || '（未选择）'}</p>
        </div>

        <div className="check-block">
          <h4>弹窗</h4>
          <Button onClick={() => { setModalConfirmed(false); setModalVisible(true); }} data-t="modal-open">
            打开弹窗
          </Button>
          <p className="check-result" data-t="modal-result">{modalConfirmed ? '弹窗确认成功' : '（弹窗未确认）'}</p>
        </div>

        <div className="check-block">
          <h4>文件上传与下载</h4>
          <Upload
            autoUpload={false}
            max={1}
            onChange={(v: any) => {
              const files = Array.isArray(v) ? v : [];
              setUploadName(files.length ? String(files[0]?.name ?? '') : '');
            }}
            data-t="uat-upload"
          />
          <p className="check-result" data-t="upload-status">{uploadName ? `已选择：${uploadName}` : '（未选择文件）'}</p>
          <Button variant="outline" onClick={onDownload} data-t="download-btn">下载样例文件</Button>
          <p className="check-result" data-t="download-status">{downloadStatus}</p>
        </div>

        <div className="check-block">
          <h4>拖拽（拖动调整顺序）</h4>
          <ul className="drag-list" data-t="drag-list">
            {items.map((it, i) => (
              <li key={it} draggable data-idx={i} data-t={`drag-item-${i}`}
                onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop}>
                {it}
              </li>
            ))}
          </ul>
          <p className="check-result" data-t="drag-order">{items.join(' → ')}</p>
        </div>
      </div>

      <Dialog
        visible={modalVisible}
        header="示例弹窗（虚构）"
        onConfirm={() => { setModalConfirmed(true); setModalVisible(false); MessagePlugin.success('已确认'); }}
        onClose={() => setModalVisible(false)}
        data-t="modal"
      >
        <p data-t="modal-body">这是第「{page}」页的示例弹窗内容，仅含虚构文本。</p>
        <span data-t="modal-confirm" onClick={() => { setModalConfirmed(true); setModalVisible(false); }} />
      </Dialog>
    </section>
  );
}
