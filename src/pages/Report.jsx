import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import ItemForm from '../components/ItemForm.jsx';

export default function Report() {
  useDocumentTitle('Report a Lost or Found Item', 'Submit a lost or found item report.');

  const location = useLocation();
  const navigate = useNavigate();
  const { addItem } = useApp();

  const preset = location.state?.preset || null;
  const defaultType = location.state?.defaultType || preset?.type || 'lost';

  const formKey = preset ? `${preset.type}-${preset.title}` : `default-${defaultType}`;

  const handleSubmit = (formData) => {
    const created = addItem(formData);
    if (!created) return;
    navigate(`/report-result/${encodeURIComponent(created.id)}`);
  };

  return (
    <div className="report-layout animate-in">
      <h1 className="page-title">Report a Lost or Found Item</h1>

      <div className="glass-card report-card">
        <ItemForm
          key={formKey}
          initialValues={preset ? { ...preset, type: defaultType } : { type: defaultType }}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
