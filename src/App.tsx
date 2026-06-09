import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { ApplicationStatus, JobApplication } from './types';

const statusOptions: ApplicationStatus[] = [
  'Applied',
  'Interview',
  'Offer',
  'Rejected',
  'Follow Up'
];

const initialFormState = {
  companyName: '',
  appliedDate: '',
  appliedThrough: '',
  status: 'Applied' as ApplicationStatus
};

function App() {
  const [form, setForm] = useState(initialFormState);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const applicationsRef = collection(db, 'applications');
    const q = query(applicationsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: JobApplication[] = snapshot.docs.map((doc) => {
          const data = doc.data() as any;
          return {
            id: doc.id,
            companyName: data.companyName ?? '',
            appliedDate: data.appliedDate ?? '',
            appliedThrough: data.appliedThrough ?? '',
            status: data.status ?? 'Applied',
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate().toISOString()
              : data.createdAt ?? ''
          };
        });
        setApplications(items);
      },
      (snapshotError) => {
        console.error('Firestore listener error:', snapshotError);
      }
    );

    return () => unsubscribe();
  }, []);

  const isValid = useMemo(() => {
    return (
      form.companyName.trim().length > 0 &&
      form.appliedDate.trim().length > 0 &&
      form.appliedThrough.trim().length > 0
    );
  }, [form]);

  const handleChange = (
    key: keyof typeof initialFormState,
    value: string
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!isValid) {
      setError('Please complete all fields before saving.');
      return;
    }

    setSaving(true);
    try {
      const applicationsRef = collection(db, 'applications');
      await addDoc(applicationsRef, {
        companyName: form.companyName.trim(),
        appliedDate: form.appliedDate,
        appliedThrough: form.appliedThrough.trim(),
        status: form.status,
        createdAt: serverTimestamp()
      });
      setForm(initialFormState);
      console.log('Application saved successfully');
    } catch (submitError) {
      console.error('Save failed:', submitError);
      setError('Unable to save the application. Please check your Firestore configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (applicationId: string, newStatus: ApplicationStatus) => {
    setError('');
    setUpdatingId(applicationId);

    try {
      const applicationRef = doc(db, 'applications', applicationId);
      await updateDoc(applicationRef, { status: newStatus });
      console.log('Status updated successfully');
    } catch (updateError) {
      console.error('Status update failed:', updateError);
      setError('Unable to update status. Check Firestore permissions.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (applicationId: string, companyName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the application for ${companyName}?`
    );
    if (!confirmed) return;

    setError('');
    setDeletingId(applicationId);

    try {
      const applicationRef = doc(db, 'applications', applicationId);
      await deleteDoc(applicationRef);
      console.log('Application deleted successfully');
    } catch (deleteError) {
      console.error('Delete failed:', deleteError);
      setError('Unable to delete application. Check Firestore permissions.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
  };

  return (
    <div className="app-shell">
      <h1 className="page-title">Job Application Tracker</h1>

      <section className="card">
        <h2>Log a new application</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="companyName">Company name</label>
            <input
              id="companyName"
              name="companyName"
              value={form.companyName}
              onChange={(event) => handleChange('companyName', event.target.value)}
              placeholder="e.g. Acme Inc"
            />
          </div>

          <div className="field-group">
            <label htmlFor="appliedDate">Applied date</label>
            <input
              id="appliedDate"
              name="appliedDate"
              type="date"
              value={form.appliedDate}
              onChange={(event) => handleChange('appliedDate', event.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="appliedThrough">Applied through</label>
            <input
              id="appliedThrough"
              name="appliedThrough"
              value={form.appliedThrough}
              onChange={(event) => handleChange('appliedThrough', event.target.value)}
              placeholder="e.g. LinkedIn, company site"
            />
          </div>

          <div className="field-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={(event) => handleChange('status', event.target.value)}
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="field-group" style={{ gridColumn: '1 / -1', color: '#b91c1c' }}>
              {error}
            </div>
          )}

          <div className="actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary-button" disabled={saving || !isValid} type="submit">
              {saving ? 'Saving...' : 'Save Application'}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Saved applications</h2>
        <div className="table-wrapper">
          {applications.length === 0 ? (
            <div className="empty-state">No applications saved yet.</div>
          ) : (
            <table className="application-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Applied date</th>
                  <th>Applied through</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr key={application.id}>
                    <td>{application.companyName}</td>
                    <td>{formatDate(application.appliedDate)}</td>
                    <td>{application.appliedThrough}</td>
                    <td>
                      <select
                        value={application.status}
                        disabled={updatingId === application.id}
                        onChange={(event) =>
                          handleStatusUpdate(application.id, event.target.value as ApplicationStatus)
                        }
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: '1px solid #d1d5db',
                          cursor: updatingId === application.id ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {statusOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        onClick={() => handleDelete(application.id, application.companyName)}
                        disabled={deletingId === application.id}
                        style={{
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          cursor: deletingId === application.id ? 'not-allowed' : 'pointer',
                          opacity: deletingId === application.id ? 0.6 : 1
                        }}
                      >
                        {deletingId === application.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
