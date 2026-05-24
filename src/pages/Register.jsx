import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';
import { toast } from 'react-toastify';

export default function Register() {
    const [form, setForm] = useState({
        fullName: '', email: '', password: '', phone: '',
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await register(form);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));
            toast.success('Account created!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logoCircle}>₹</div>
                <h2 style={styles.title}>Create Account</h2>
                <p style={styles.subtitle}>Start your UPI journey</p>

                <form onSubmit={handleRegister}>
                    {[
                        { label: 'Full Name', name: 'fullName', type: 'text', placeholder: 'Priyansh Sinha' },
                        { label: 'Email', name: 'email', type: 'email', placeholder: 'you@example.com' },
                        { label: 'Password', name: 'password', type: 'password', placeholder: '••••••••' },
                        { label: 'Phone', name: 'phone', type: 'tel', placeholder: '9876543210' },
                    ].map((field) => (
                        <div key={field.name} style={styles.inputGroup}>
                            <label style={styles.label}>{field.label}</label>
                            <input
                                style={styles.input}
                                type={field.type}
                                name={field.name}
                                placeholder={field.placeholder}
                                value={form[field.name]}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    ))}
                    <button style={styles.button} type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p style={styles.link}>
                    Already have an account?{' '}
                    <Link to="/" style={styles.linkText}>Sign in</Link>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)',
    },
    card: {
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '24px',
        padding: '48px 40px',
        width: '400px',
        textAlign: 'center',
    },
    logoCircle: {
        width: '64px',
        height: '64px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #534AB7, #7F77DD)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '28px',
        color: '#fff',
        margin: '0 auto 20px',
        lineHeight: '64px',
    },
    title: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: '8px',
    },
    subtitle: {
        fontSize: '14px',
        color: 'rgba(255,255,255,0.5)',
        marginBottom: '32px',
    },
    inputGroup: {
        textAlign: 'left',
        marginBottom: '16px',
    },
    label: {
        display: 'block',
        fontSize: '13px',
        color: 'rgba(255,255,255,0.6)',
        marginBottom: '8px',
    },
    input: {
        width: '100%',
        padding: '14px 16px',
        background: 'rgba(255,255,255,0.07)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '12px',
        color: '#ffffff',
        fontSize: '15px',
        outline: 'none',
        boxSizing: 'border-box',
    },
    button: {
        width: '100%',
        padding: '15px',
        background: 'linear-gradient(135deg, #534AB7, #7F77DD)',
        color: '#ffffff',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
        marginBottom: '24px',
    },
    link: {
        fontSize: '14px',
        color: 'rgba(255,255,255,0.5)',
    },
    linkText: {
        color: '#7F77DD',
        textDecoration: 'none',
        fontWeight: '500',
    },
};