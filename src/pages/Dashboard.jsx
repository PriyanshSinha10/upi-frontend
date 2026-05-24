import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWallet, topUp, transfer, getHistory } from '../services/api';
import { toast } from 'react-toastify';

export default function Dashboard() {
    const [wallet, setWallet] = useState(null);
    const [history, setHistory] = useState([]);
    const [activeTab, setActiveTab] = useState('home');
    const [receiverUpiId, setReceiverUpiId] = useState('');
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [topUpAmount, setTopUpAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user'));
    const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase();

    useEffect(() => {
        fetchWallet();
        fetchHistory();
    }, []);

    const fetchWallet = async () => {
        try {
            const res = await getWallet();
            setWallet(res.data);
        } catch {
            toast.error('Failed to load wallet');
        }
    };

    const fetchHistory = async () => {
        try {
            const res = await getHistory();
            setHistory(res.data);
        } catch {
            toast.error('Failed to load history');
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await transfer({ receiverUpiId, amount: parseFloat(amount), note });
            toast.success('Money sent successfully!');
            setReceiverUpiId(''); setAmount(''); setNote('');
            fetchWallet(); fetchHistory();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Transfer failed');
        } finally {
            setLoading(false);
        }
    };

    const handleTopUp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await topUp(topUpAmount);
            toast.success('Money added!');
            setTopUpAmount('');
            fetchWallet();
        } catch {
            toast.error('Top up failed');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div style={styles.container}>
            {/* Sidebar */}
            <div style={styles.sidebar}>
                <div style={styles.sidebarLogo}>
                    <div style={styles.logoCircle}>₹</div>
                    <span style={styles.logoText}>UPI Pay</span>
                </div>

                <nav style={styles.nav}>
                    {[
                        { id: 'home', icon: '⌂', label: 'Dashboard' },
                        { id: 'send', icon: '↑', label: 'Send Money' },
                        { id: 'add', icon: '+', label: 'Add Money' },
                        { id: 'history', icon: '↻', label: 'History' },
                    ].map(item => (
                        <div
                            key={item.id}
                            style={{
                                ...styles.navItem,
                                ...(activeTab === item.id ? styles.navItemActive : {}),
                            }}
                            onClick={() => setActiveTab(item.id)}
                        >
                            <span style={styles.navIcon}>{item.icon}</span>
                            <span>{item.label}</span>
                        </div>
                    ))}
                </nav>

                <div style={styles.sidebarBottom}>
                    <div style={styles.userInfo}>
                        <div style={styles.avatar}>{initials}</div>
                        <div>
                            <p style={styles.userName}>{user?.fullName}</p>
                            <p style={styles.userUpi}>{user?.upiId}</p>
                        </div>
                    </div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div style={styles.main}>

                {/* Balance Card - always visible */}
                <div style={styles.balanceCard}>
                    <div>
                        <p style={styles.balanceLabel}>Available Balance</p>
                        <h1 style={styles.balanceAmount}>
                            ₹{wallet?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}
                        </h1>
                        <p style={styles.upiId}>{wallet?.upiId}</p>
                    </div>
                    <div style={styles.limitBadge}>
                        <p style={styles.limitLabel}>Daily Limit</p>
                        <p style={styles.limitAmount}>₹{wallet?.dailyLimit?.toLocaleString('en-IN') || '0'}</p>
                    </div>
                </div>

                {/* Home Tab */}
                {activeTab === 'home' && (
                    <div>
                        <div style={styles.quickActions}>
                            {[
                                { icon: '↑', label: 'Send', color: '#7F77DD', tab: 'send' },
                                { icon: '+', label: 'Add Money', color: '#1D9E75', tab: 'add' },
                                { icon: '↻', label: 'History', color: '#EF9F27', tab: 'history' },
                            ].map(action => (
                                <div
                                    key={action.tab}
                                    style={styles.actionCard}
                                    onClick={() => setActiveTab(action.tab)}
                                >
                                    <div style={{ ...styles.actionIcon, background: action.color + '22' }}>
                                        <span style={{ color: action.color, fontSize: '22px' }}>{action.icon}</span>
                                    </div>
                                    <p style={styles.actionLabel}>{action.label}</p>
                                </div>
                            ))}
                        </div>

                        <h3 style={styles.sectionTitle}>Recent Transactions</h3>
                        {history.slice(0, 5).map(tx => (
                            <TransactionItem key={tx.id} tx={tx} wallet={wallet} />
                        ))}
                        {history.length === 0 && <p style={styles.empty}>No transactions yet</p>}
                    </div>
                )}

                {/* Send Money Tab */}
                {activeTab === 'send' && (
                    <div style={styles.formCard}>
                        <h3 style={styles.formTitle}>Send Money</h3>
                        <p style={styles.formSubtitle}>Transfer instantly to any UPI ID</p>
                        <form onSubmit={handleTransfer}>
                            <FormField label="Receiver UPI ID" placeholder="example@upi"
                                value={receiverUpiId} onChange={e => setReceiverUpiId(e.target.value)} />
                            <FormField label="Amount (₹)" type="number" placeholder="Enter amount"
                                value={amount} onChange={e => setAmount(e.target.value)} />
                            <FormField label="Note (optional)" placeholder="What's this for?"
                                value={note} onChange={e => setNote(e.target.value)} required={false} />
                            <button style={styles.submitBtn} type="submit" disabled={loading}>
                                {loading ? 'Sending...' : 'Send Money →'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Add Money Tab */}
                {activeTab === 'add' && (
                    <div style={styles.formCard}>
                        <h3 style={styles.formTitle}>Add Money</h3>
                        <p style={styles.formSubtitle}>Top up your UPI wallet instantly</p>
                        <form onSubmit={handleTopUp}>
                            <FormField label="Amount (₹)" type="number" placeholder="Enter amount"
                                value={topUpAmount} onChange={e => setTopUpAmount(e.target.value)} />
                            <div style={styles.quickAmounts}>
                                {[500, 1000, 2000, 5000].map(amt => (
                                    <button key={amt} type="button"
                                        style={styles.quickAmtBtn}
                                        onClick={() => setTopUpAmount(amt.toString())}>
                                        ₹{amt}
                                    </button>
                                ))}
                            </div>
                            <button style={styles.submitBtn} type="submit" disabled={loading}>
                                {loading ? 'Adding...' : 'Add Money →'}
                            </button>
                        </form>
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div>
                        <h3 style={styles.sectionTitle}>All Transactions</h3>
                        {history.length === 0
                            ? <p style={styles.empty}>No transactions yet</p>
                            : history.map(tx => (
                                <TransactionItem key={tx.id} tx={tx} wallet={wallet} />
                            ))
                        }
                    </div>
                )}
            </div>
        </div>
    );
}

function FormField({ label, type = 'text', placeholder, value, onChange, required = true }) {
    return (
        <div style={{ marginBottom: '20px' }}>
            <label style={fStyles.label}>{label}</label>
            <input
                style={fStyles.input}
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
            />
        </div>
    );
}

function TransactionItem({ tx, wallet }) {
    const isSender = tx.senderUpiId === wallet?.upiId;
    return (
        <div style={tStyles.item}>
            <div style={tStyles.avatarWrap}>
                <div style={tStyles.avatar}>
                    {isSender ? tx.receiverName[0] : tx.senderName[0]}
                </div>
            </div>
            <div style={tStyles.info}>
                <p style={tStyles.name}>
                    {isSender ? `Sent to ${tx.receiverName}` : `Received from ${tx.senderName}`}
                </p>
                <p style={tStyles.note}>{tx.note || 'No note'}</p>
                <p style={tStyles.date}>{new Date(tx.createdAt).toLocaleString()}</p>
            </div>
            <div style={tStyles.right}>
                <p style={{ ...tStyles.amount, color: isSender ? '#E24B4A' : '#1D9E75' }}>
                    {isSender ? '-' : '+'}₹{tx.amount}
                </p>
                <span style={tStyles.badge}>Success</span>
            </div>
        </div>
    );
}

const styles = {
    container: { display: 'flex', minHeight: '100vh', background: '#0f0f1a' },
    sidebar: {
        width: '240px', background: '#13131f', borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', padding: '24px 16px',
    },
    sidebarLogo: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', paddingLeft: '8px' },
    logoCircle: {
        width: '36px', height: '36px', borderRadius: '50%',
        background: 'linear-gradient(135deg, #534AB7, #7F77DD)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '16px', color: '#fff',
    },
    logoText: { fontSize: '18px', fontWeight: '700', color: '#fff' },
    nav: { flex: 1 },
    navItem: {
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '12px 16px', borderRadius: '12px', cursor: 'pointer',
        color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '4px',
        transition: 'all 0.2s',
    },
    navItemActive: { background: 'rgba(127,119,221,0.15)', color: '#7F77DD' },
    navIcon: { fontSize: '18px', width: '20px', textAlign: 'center' },
    sidebarBottom: { borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '16px' },
    userInfo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' },
    avatar: {
        width: '36px', height: '36px', borderRadius: '50%',
        background: 'linear-gradient(135deg, #534AB7, #7F77DD)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '13px', fontWeight: '600', color: '#fff', flexShrink: 0,
    },
    userName: { fontSize: '13px', fontWeight: '500', color: '#fff', margin: 0 },
    userUpi: { fontSize: '11px', color: 'rgba(255,255,255,0.4)', margin: 0 },
    logoutBtn: {
        width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
        color: 'rgba(255,255,255,0.6)', fontSize: '13px', cursor: 'pointer',
    },
    main: { flex: 1, padding: '32px', overflowY: 'auto' },
    balanceCard: {
        background: 'linear-gradient(135deg, #534AB7, #7F77DD)',
        borderRadius: '20px', padding: '28px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '28px',
    },
    balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: '0 0 6px' },
    balanceAmount: { color: '#fff', fontSize: '40px', fontWeight: '700', margin: '0 0 6px' },
    upiId: { color: 'rgba(255,255,255,0.6)', fontSize: '13px', margin: 0 },
    limitBadge: {
        background: 'rgba(255,255,255,0.15)', borderRadius: '14px',
        padding: '16px 20px', textAlign: 'center',
    },
    limitLabel: { color: 'rgba(255,255,255,0.7)', fontSize: '11px', margin: '0 0 4px' },
    limitAmount: { color: '#fff', fontSize: '16px', fontWeight: '600', margin: 0 },
    quickActions: { display: 'flex', gap: '16px', marginBottom: '32px' },
    actionCard: {
        flex: 1, background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '16px', padding: '20px', textAlign: 'center', cursor: 'pointer',
    },
    actionIcon: {
        width: '48px', height: '48px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
    },
    actionLabel: { color: 'rgba(255,255,255,0.8)', fontSize: '13px', margin: 0 },
    sectionTitle: { color: '#fff', fontSize: '16px', fontWeight: '600', marginBottom: '16px' },
    empty: { color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '40px 0' },
    formCard: {
        background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '20px', padding: '32px', maxWidth: '480px',
    },
    formTitle: { color: '#fff', fontSize: '20px', fontWeight: '600', margin: '0 0 6px' },
    formSubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: '0 0 28px' },
    submitBtn: {
        width: '100%', padding: '15px',
        background: 'linear-gradient(135deg, #534AB7, #7F77DD)',
        color: '#fff', border: 'none', borderRadius: '12px',
        fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '8px',
    },
    quickAmounts: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
    quickAmtBtn: {
        padding: '8px 18px', background: 'rgba(127,119,221,0.15)',
        border: '1px solid rgba(127,119,221,0.3)', borderRadius: '20px',
        color: '#7F77DD', fontSize: '13px', cursor: 'pointer',
    },
};

const fStyles = {
    label: { display: 'block', fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' },
    input: {
        width: '100%', padding: '14px 16px',
        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px', color: '#fff', fontSize: '15px', outline: 'none', boxSizing: 'border-box',
    },
};

const tStyles = {
    item: {
        display: 'flex', alignItems: 'center', gap: '14px',
        background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '14px', padding: '16px', marginBottom: '10px',
    },
    avatarWrap: {},
    avatar: {
        width: '42px', height: '42px', borderRadius: '50%',
        background: 'rgba(127,119,221,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#7F77DD', fontSize: '16px', fontWeight: '600',
    },
    info: { flex: 1 },
    name: { color: '#fff', fontSize: '14px', fontWeight: '500', margin: '0 0 3px' },
    note: { color: 'rgba(255,255,255,0.4)', fontSize: '12px', margin: '0 0 3px' },
    date: { color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: 0 },
    right: { textAlign: 'right' },
    amount: { fontSize: '15px', fontWeight: '600', margin: '0 0 4px' },
    badge: {
        background: 'rgba(29,158,117,0.15)', color: '#1D9E75',
        fontSize: '10px', padding: '2px 8px', borderRadius: '10px',
    },
};