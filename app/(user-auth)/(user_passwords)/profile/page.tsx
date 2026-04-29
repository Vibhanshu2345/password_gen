"use client";   
import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import {
  Lock,
  Eye,
  EyeOff,
  Copy,
  Plus,
  Search,
  Settings,
  LogOut,
  Menu,
  X,
  Check,
  AlertCircle,
  Shield,
  Zap,
  ArrowRight,
  Edit,
  User,
  TrendingUp,
  PieChart,
  BarChart3,
  Clock,
  Key,
} from 'lucide-react';

interface StoredPassword {
  id: string;
  name: string;
  username: string;
  password: string;
  website: string;
  lastModified: Date;
  algorithm: string;
  isSaved?: boolean;
  isupdatepassword?: boolean;
  bcryptpass?: string;
  argon2pass?: string;
  cryptojspass?: string;
}

interface PasswordStrengthScore {
  score: number;
  label: string;
  color: string;
  percentage: number;
}

function Page() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'passwords' | 'generator' | 'strength' | 'compare' | 'hash' | 'profile'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [passwordToDelete, setPasswordToDelete] = useState<string | null>(null);
  const [editingPassword, setEditingPassword] = useState<StoredPassword | null>(null);
  const [copied, setCopied] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [passwords, setPasswords] = useState<StoredPassword[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(
    new Set()
  );

  // Password Manager States
  const [newPassword, setNewPassword] = useState({
    password: '',
    website: '',
    algorithm: 'bcrypt',
  });

  // Password Tools States
  const [generatedPassword, setGeneratedPassword] = useState('GeneratedPass123!');
  const [passwordLength, setPasswordLength] = useState(16);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);

  // Compare Passwords States with difference tracking
  const [comparePass1, setComparePass1] = useState('Password123!');
  const [comparePass2, setComparePass2] = useState('Password123!');
  const [selectedPassword1, setSelectedPassword1] = useState('');
  const [selectedPassword2, setSelectedPassword2] = useState('');
  const [showPasswordDiff, setShowPasswordDiff] = useState(false);

  // Hash Generator States
  const [hashInput, setHashInput] = useState('');
  const [selectedHashType, setSelectedHashType] = useState('sha256');

  // Fetch passwords from database on mount
  useEffect(() => {
    const fetchPasswords = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axios.get('/api/profile',{
          withCredentials: true,
        });
        
        if (data.success && data.data.passwords) {
          // Transform database passwords to match StoredPassword interface
          const transformedPasswords: StoredPassword[] = data.data.passwords.map((pwd: any) => ({
            id: pwd.id,
            name: pwd.website || 'Unnamed',
            username: '', // Database doesn't have username field
            password: pwd.password,
            website: pwd.website,
            lastModified: new Date(pwd.updatedAt || pwd.createdAt),
            algorithm: pwd.bcryptpass ? 'bcrypt' : pwd.argon2pass ? 'argon2' : 'sha256',
            isSaved: true,
            isupdatepassword: pwd.isupdatepassword || false,
            bcryptpass: pwd.bcryptpass,
            argon2pass: pwd.argon2pass,
            cryptojspass: pwd.cryptojspass,
          }));
          setPasswords(transformedPasswords);
        } else {
          setError(data.message || 'Failed to load passwords');
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch passwords from server');
        console.error('Error fetching passwords:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPasswords();
  }, []);

  // Filter passwords
  const filteredPasswords = useMemo(() => {
    return passwords.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.website.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [passwords, searchQuery]);

  // Password Strength Checker
  const checkPasswordStrength = (pwd: string): PasswordStrengthScore => {
    if (!pwd) return { score: 0, label: 'Very Weak', color: 'red', percentage: 0 };

    let score = 0;
    let maxScore = 0;

    // Length scoring (max 30 points)
    maxScore += 30;
    if (pwd.length >= 8) score += 10;
    if (pwd.length >= 12) score += 10;
    if (pwd.length >= 16) score += 10;

    // Character variety (max 40 points)
    maxScore += 40;
    if (/[a-z]/.test(pwd)) score += 10;
    if (/[A-Z]/.test(pwd)) score += 10;
    if (/[0-9]/.test(pwd)) score += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) score += 10;

    // Bonus for character diversity (max 15 points)
    maxScore += 15;
    const uniqueChars = new Set(pwd).size;
    const diversityRatio = uniqueChars / pwd.length;
    if (diversityRatio > 0.7) score += 15;
    else if (diversityRatio > 0.5) score += 10;
    else if (diversityRatio > 0.3) score += 5;

    // Penalties (max 15 points deduction)
    maxScore += 15;
    let penalties = 0;
    
    // Check for repeated characters (aaa, 111)
    if (/(.)\1{2,}/.test(pwd)) penalties += 5;
    
    // Check for sequential characters (abc, 123)
    const hasSequential = /abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789/i.test(pwd);
    if (hasSequential) penalties += 5;
    
    // Check for common patterns
    const commonPatterns = ['password', 'admin', '12345', 'qwerty', 'letmein', 'welcome'];
    if (commonPatterns.some(pattern => pwd.toLowerCase().includes(pattern))) penalties += 5;
    
    score += Math.max(0, 15 - penalties);

    // Calculate percentage (0-100)
    const percentage = Math.round((score / maxScore) * 100);

    // Determine label and color based on percentage
    let label: string;
    let color: string;
    let finalScore: number;

    if (percentage >= 90) {
      label = 'Very Strong';
      color = 'emerald';
      finalScore = 5;
    } else if (percentage >= 70) {
      label = 'Strong';
      color = 'green';
      finalScore = 4;
    } else if (percentage >= 50) {
      label = 'Good';
      color = 'lime';
      finalScore = 3;
    } else if (percentage >= 30) {
      label = 'Fair';
      color = 'yellow';
      finalScore = 2;
    } else if (percentage >= 15) {
      label = 'Weak';
      color = 'orange';
      finalScore = 1;
    } else {
      label = 'Very Weak';
      color = 'red';
      finalScore = 0;
    }

    return { score: finalScore, label, color, percentage };
  };

  // Get detailed password requirements
  const getPasswordRequirements = (pwd: string) => {
    return {
      hasMinLength: pwd.length >= 8,
      hasGoodLength: pwd.length >= 12,
      hasUppercase: /[A-Z]/.test(pwd),
      hasLowercase: /[a-z]/.test(pwd),
      hasNumber: /[0-9]/.test(pwd),
      hasSymbol: /[^a-zA-Z0-9]/.test(pwd),
      noRepeating: !/(.)\1{2,}/.test(pwd),
      noSequential: !/abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789/i.test(pwd),
    };
  };

  // Dashboard stats with calculations
  const dashboardStats = useMemo(() => {
    const strongCount = passwords.filter(p => checkPasswordStrength(p.password).score >= 4).length;
    const weakCount = passwords.filter(p => checkPasswordStrength(p.password).score < 3).length;
    const mediumCount = passwords.length - strongCount - weakCount;
    
    return {
      total: passwords.length,
      strong: strongCount,
      medium: mediumCount,
      weak: weakCount,
      strengthPercentages: {
        strong: passwords.length ? Math.round((strongCount / passwords.length) * 100) : 0,
        medium: passwords.length ? Math.round((mediumCount / passwords.length) * 100) : 0,
        weak: passwords.length ? Math.round((weakCount / passwords.length) * 100) : 0,
      }
    };
  }, [passwords]);

  // Algorithm distribution
  const algorithmStats = useMemo(() => {
    const stats = passwords.reduce((acc, pwd) => {
      acc[pwd.algorithm] = (acc[pwd.algorithm] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(stats).map(([algorithm, count]) => ({
      algorithm,
      count,
      percentage: Math.round((count / passwords.length) * 100),
    }));
  }, [passwords]);

  // Calculate time to crack password
  const calculateTimeToCrack = (password: string) => {
    const charsetSize = 
      (/[a-z]/.test(password) ? 26 : 0) +
      (/[A-Z]/.test(password) ? 26 : 0) +
      (/[0-9]/.test(password) ? 10 : 0) +
      (/[^a-zA-Z0-9]/.test(password) ? 32 : 0);
    
    const combinations = Math.pow(charsetSize, password.length);
    const attemptsPerSecond = 1e9; // 1 billion attempts per second (modern GPU)
    const seconds = combinations / attemptsPerSecond;
    
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
    if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} years`;
    return `${(seconds / 31536000).toExponential(2)} years`;
  };

  // Get password complexity details
  const getPasswordComplexity = (password: string) => {
    return {
      length: password.length,
      hasLowercase: /[a-z]/.test(password),
      hasUppercase: /[A-Z]/.test(password),
      hasNumbers: /[0-9]/.test(password),
      hasSpecial: /[^a-zA-Z0-9]/.test(password),
      uniqueChars: new Set(password).size,
      entropy: Math.log2(Math.pow(
        (/[a-z]/.test(password) ? 26 : 0) +
        (/[A-Z]/.test(password) ? 26 : 0) +
        (/[0-9]/.test(password) ? 10 : 0) +
        (/[^a-zA-Z0-9]/.test(password) ? 32 : 0),
        password.length
      )).toFixed(2),
    };
  };

  // Get password differences for comparison
  const getPasswordDifferences = (pass1: string, pass2: string) => {
    const differences: Array<{
      position: number;
      type: 'substitution' | 'addition' | 'deletion';
      char1?: string;
      char2?: string;
    }> = [];
    
    const maxLength = Math.max(pass1.length, pass2.length);
    
    for (let i = 0; i < maxLength; i++) {
      const char1 = pass1[i];
      const char2 = pass2[i];
      
      if (char1 !== char2) {
        if (char1 === undefined) {
          differences.push({ position: i, type: 'addition', char2 });
        } else if (char2 === undefined) {
          differences.push({ position: i, type: 'deletion', char1 });
        } else {
          differences.push({ position: i, type: 'substitution', char1, char2 });
        }
      }
    }
    
    return differences;
  };

  const renderPasswordWithDifferences = (password: string, isFirst: boolean) => {
    const differences = getPasswordDifferences(comparePass1, comparePass2);
    
    return password.split('').map((char, index) => {
      const diff = differences.find(d => d.position === index);
      let className = '';
      
      if (diff) {
        if (diff.type === 'addition' && !isFirst) {
          className = 'bg-green-500/30 text-green-200';
        } else if (diff.type === 'deletion' && isFirst) {
          className = 'bg-red-500/30 text-red-200';
        } else if (diff.type === 'substitution') {
          className = 'bg-yellow-500/30 text-yellow-200';
        }
      }
      
      return (
        <span key={index} className={className}>
          {char}
        </span>
      );
    });
  };

  // Generate Password
  const generatePassword = () => {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let chars = lowercase + uppercase;
    if (includeNumbers) chars += numbers;
    if (includeSymbols) chars += symbols;

    let password = '';
    for (let i = 0; i < passwordLength; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    setGeneratedPassword(password);
  };

  // Simple Hash (client-side demo - not cryptographically secure for production)
  const generateHash = async (text: string, type: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);

    try {
      const hashBuffer = await crypto.subtle.digest(type.replace('sha', 'SHA-'), data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      return 'Hash generation not supported for this algorithm';
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  const addPassword = async () => {
    if (newPassword.password && newPassword.website) {
      try {
        setLoading(true);
        setError(null);
        
        // Calculate character counts
        const lowercasecount = (newPassword.password.match(/[a-z]/g) || []).length;
        const uppercasecount = (newPassword.password.match(/[A-Z]/g) || []).length;
        const numberscount = (newPassword.password.match(/[0-9]/g) || []).length;
        const symbolscount = (newPassword.password.match(/[^a-zA-Z0-9]/g) || []).length;
        
        const { data } = await axios.put('/api/createpass', {
          password: newPassword.password,
          website: newPassword.website,
          lowercasecount,
          uppercasecount,
          numberscount,
          symbolscount,
          specialCharscount: symbolscount,
        });
        
        if (data.success && data.password) {
          // Add new password to state
          const newPwd: StoredPassword = {
            id: data.password.id,
            name: data.password.website,
            username: '',
            password: data.password.password,
            website: data.password.website,
            lastModified: new Date(data.password.createdAt),
            algorithm: newPassword.algorithm,
            isSaved: true,
            isupdatepassword: false,
            bcryptpass: data.password.bcryptpass,
            argon2pass: data.password.argon2pass,
            cryptojspass: data.password.cryptojspass,
          };
          
          setPasswords([newPwd, ...passwords]);
          setNewPassword({
            password: '',
            website: '',
            algorithm: 'bcrypt',
          });
          setShowAddPassword(false);
        } else {
          setError(data.message || 'Failed to create password');
        }
      } catch (err: any) {
        console.error('Error creating password:', err);
        setError(err.response?.data?.message || 'Failed to create password. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const openEditPassword = (pwd: StoredPassword) => {
    setEditingPassword(pwd);
    setShowEditPassword(true);
  };

  const updatePassword = async () => {
    if (editingPassword) {
      try {
        setLoading(true);
        setError(null);
        
        // Calculate character counts
        const lowercasecount = (editingPassword.password.match(/[a-z]/g) || []).length;
        const uppercasecount = (editingPassword.password.match(/[A-Z]/g) || []).length;
        const numberscount = (editingPassword.password.match(/[0-9]/g) || []).length;
        const symbolscount = (editingPassword.password.match(/[^a-zA-Z0-9]/g) || []).length;
        
        const { data } = await axios.post(`/api/updatepass/${editingPassword.id}`, {
          password: editingPassword.password,
          website: editingPassword.website,
          lowercasecount,
          uppercasecount,
          numberscount,
          symbolscount,
          specialCharscount: symbolscount,
        },{withCredentials: true });
        
        if (data.success && data.password) {
          // Update password in state with isupdatepassword flag
          setPasswords(passwords.map(p => 
            p.id === editingPassword.id 
              ? { 
                  ...editingPassword, 
                  lastModified: new Date(data.password.updatedAt),
                  isSaved: true,
                  isupdatepassword: data.password.isupdatepassword || true,
                  bcryptpass: data.password.bcryptpass ?? editingPassword.bcryptpass,
                  argon2pass: data.password.argon2pass ?? editingPassword.argon2pass,
                  cryptojspass: data.password.cryptojspass ?? editingPassword.cryptojspass,
                }
              : p
          ));
          setEditingPassword(null);
          setShowEditPassword(false);
        } else {
          setError(data.message || 'Failed to update password');
        }
      } catch (err: any) {
        console.error('Error updating password:', err);
        if (err.response?.status === 403) {
          setError('You are not authorized to update this password');
        } else {
          setError(err.response?.data?.message || 'Failed to update password. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const openDeleteConfirm = (id: string) => {
    setPasswordToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (passwordToDelete) {
      try {
        setLoading(true);
        setError(null);
        
        const { data } = await axios.delete(`/api/(password)/deletepass/${passwordToDelete}`);
        
        if (data.success) {
          setPasswords(passwords.filter((p) => p.id !== passwordToDelete));
          setPasswordToDelete(null);
          setShowDeleteConfirm(false);
        } else {
          setError(data.message || 'Failed to delete password');
        }
      } catch (err: any) {
        console.error('Error deleting password:', err);
        if (err.response?.status === 403) {
          setError('You are not authorized to delete this password');
        } else if (err.response?.status === 404) {
          setError('Password not found');
        } else {
          setError(err.response?.data?.message || 'Failed to delete password. Please try again.');
        }
      } finally {
        setLoading(false);
        setShowDeleteConfirm(false);
      }
    }
  };

  const cancelDelete = () => {
    setPasswordToDelete(null);
    setShowDeleteConfirm(false);
  };

  const togglePasswordVisibility = (id: string) => {
    const newVisible = new Set(visiblePasswords);
    if (newVisible.has(id)) {
      newVisible.delete(id);
    } else {
      newVisible.add(id);
    }
    setVisiblePasswords(newVisible);
  };

  const deletePassword = (id: string) => {
    setPasswords(passwords.filter((p) => p.id !== id));
  };

  const handlePasswordSelection = (passwordId: string, target: '1' | '2') => {
    const selectedPass = passwords.find(p => p.id === passwordId);
    if (selectedPass) {
      if (target === '1') {
        setComparePass1(selectedPass.password);
        setSelectedPassword1(passwordId);
      } else {
        setComparePass2(selectedPass.password);
        setSelectedPassword2(passwordId);
      }
    }
  };

  const strength1 = checkPasswordStrength(comparePass1);
  const strength2 = checkPasswordStrength(comparePass2);
  const passwordsMatch = comparePass1 === comparePass2;
  const complexity1 = getPasswordComplexity(comparePass1);
  const complexity2 = getPasswordComplexity(comparePass2);
  const timeToCrack1 = calculateTimeToCrack(comparePass1);
  const timeToCrack2 = calculateTimeToCrack(comparePass2);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen w-64 bg-slate-950 border-r border-slate-700 transition-transform duration-300 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">John Doe</p>
              <p className="text-xs text-slate-400 truncate">john.doe@example.com</p>
            </div>
            <button className="p-1.5 hover:bg-slate-700 rounded transition-colors flex-shrink-0">
              <Settings className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Zap },
            { id: 'passwords', label: 'My Passwords', icon: Lock },
            { id: 'generator', label: 'Password Generator', icon: Zap },
            { id: 'strength', label: 'Strength Checker', icon: Shield },
            { id: 'compare', label: 'Compare Passwords', icon: ArrowRight },
            { id: 'profile', label: 'User Profile', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as typeof activeTab);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
          <button className="w-full flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}
      >
        {/* Header */}
        <div className="border-b border-slate-700 bg-slate-950/50 backdrop-blur sticky top-0 z-30">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              >
                {sidebarOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
            
            <h2 className="text-lg font-semibold">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'passwords' && 'My Passwords'}
              {activeTab === 'generator' && 'Password Generator'}
              {activeTab === 'strength' && 'Strength Checker'}
              {activeTab === 'compare' && 'Compare Passwords'}
              {activeTab === 'profile' && 'User Profile'}
            </h2>
            <div className="w-10" />
          </div>
        </div>

        <div className="p-6 max-w-7xl">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Passwords',
                    value: dashboardStats.total,
                    icon: Lock,
                    color: 'cyan',
                    trend: '+12%'
                  },
                  {
                    label: 'Strong Passwords',
                    value: dashboardStats.strong,
                    icon: Shield,
                    color: 'green',
                    trend: '+8%'
                  },
                  {
                    label: 'Weak Passwords',
                    value: dashboardStats.weak,
                    icon: AlertCircle,
                    color: 'orange',
                    trend: '-5%'
                  },
                  {
                    label: 'Recently Added',
                    value: passwords.filter(p => {
                      const daysSinceModified = Math.floor((Date.now() - new Date(p.lastModified).getTime()) / (1000 * 60 * 60 * 24));
                      return daysSinceModified <= 7;
                    }).length,
                    icon: Plus,
                    color: 'blue',
                    trend: '+3'
                  },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  const colorClass = {
                    cyan: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/20',
                    green: 'from-green-500/20 to-green-600/10 border-green-500/20',
                    orange:
                      'from-orange-500/20 to-orange-600/10 border-orange-500/20',
                    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/20',
                  }[stat.color];

                  return (
                    <div
                      key={i}
                      className={`bg-gradient-to-br ${colorClass} border rounded-lg p-6 backdrop-blur`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-slate-300 text-sm">{stat.label}</p>
                          <p className="text-3xl font-bold mt-2">{stat.value}</p>
                          <div className="flex items-center gap-1 mt-2">
                            <TrendingUp className="w-3 h-3 text-green-400" />
                            <span className="text-xs text-green-400">{stat.trend}</span>
                          </div>
                        </div>
                        <Icon className="w-12 h-12 opacity-50" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Charts and Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Password Strength Distribution */}
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-6 backdrop-blur">
                  <div className="flex items-center gap-2 mb-4">
                    <PieChart className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-lg font-semibold">Password Strength</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-green-400">Strong</span>
                        <span className="text-sm font-medium">{dashboardStats.strengthPercentages.strong}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all" 
                          style={{width: `${dashboardStats.strengthPercentages.strong}%`}}
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-blue-400">Medium</span>
                        <span className="text-sm font-medium">{dashboardStats.strengthPercentages.medium}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all" 
                          style={{width: `${dashboardStats.strengthPercentages.medium}%`}}
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-orange-400">Weak</span>
                        <span className="text-sm font-medium">{dashboardStats.strengthPercentages.weak}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2">
                        <div 
                          className="bg-orange-500 h-2 rounded-full transition-all" 
                          style={{width: `${dashboardStats?.strengthPercentages.weak}%`}}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Algorithm Distribution */}
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-6 backdrop-blur">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="w-5 h-5 text-purple-400" />
                    <h3 className="text-lg font-semibold">Algorithms Used</h3>
                  </div>
                  <div className="space-y-4">
                    {algorithmStats.map((stat, i) => (
                      <div key={stat.algorithm} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-300">{stat.algorithm.toUpperCase()}</span>
                          <span className="text-sm font-medium">{stat.count}</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all ${
                              i === 0 ? 'bg-purple-500' : 
                              i === 1 ? 'bg-pink-500' : 'bg-indigo-500'
                            }`}
                            style={{width: `${stat.percentage}%`}}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Security Tips */}
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-6 backdrop-blur">
                  <h3 className="text-lg font-semibold mb-4">Security Tips</h3>
                  <ul className="space-y-3">
                    {[
                      'Use unique passwords for each service',
                      'Enable two-factor authentication',
                      'Update passwords regularly',
                      'Avoid common password patterns',
                      'Use password manager for security',
                    ].map((tip, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-slate-300">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-6 backdrop-blur">
                <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {[
                    { action: 'Password Updated', service: 'Gmail', time: '2 hours ago', type: 'update' },
                    { action: 'Password Added', service: 'LinkedIn', time: '1 day ago', type: 'add' },
                    { action: 'Strength Check', service: 'GitHub', time: '3 days ago', type: 'check' },
                    { action: 'Password Deleted', service: 'Old Account', time: '5 days ago', type: 'delete' },
                  ].map((activity, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3 border-b border-slate-700 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.type === 'add' ? 'bg-green-400' :
                          activity.type === 'update' ? 'bg-blue-400' :
                          activity.type === 'delete' ? 'bg-red-400' : 'bg-yellow-400'
                        }`} />
                        <div>
                          <span className="text-sm text-slate-300">{activity.action}</span>
                          <span className="text-sm text-slate-500 ml-2">for {activity.service}</span>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* My Passwords */}
          {activeTab === 'passwords' && (
            <div className="space-y-6">
              <div className="flex gap-4 items-center">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search passwords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button
                  onClick={() => setShowAddPassword(true)}
                  className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Add Password
                </button>
              </div>

              {/* Add Password Modal */}
              {showAddPassword && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-4">Add New Password</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Password</label>
                        <input
                          type="text"
                          placeholder="Enter password"
                          value={newPassword.password}
                          onChange={(e) =>
                            setNewPassword({
                              ...newPassword,
                              password: e.target.value,
                            })
                          }
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        
                        {/* Real-time Password Strength Indicator */}
                        {newPassword.password && (() => {
                          const strength = checkPasswordStrength(newPassword.password);
                          const requirements = getPasswordRequirements(newPassword.password);
                          
                          return (
                            <div className="mt-3 space-y-3">
                              {/* Strength Bar */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-slate-400">Password Strength</span>
                                  <span className={`font-semibold ${
                                    strength.color === 'emerald' ? 'text-emerald-400' :
                                    strength.color === 'green' ? 'text-green-400' :
                                    strength.color === 'lime' ? 'text-lime-400' :
                                    strength.color === 'yellow' ? 'text-yellow-400' :
                                    strength.color === 'orange' ? 'text-orange-400' :
                                    'text-red-400'
                                  }`}>
                                    {strength.percentage}% - {strength.label}
                                  </span>
                                </div>
                                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${
                                      strength.color === 'emerald' ? 'bg-emerald-500' :
                                      strength.color === 'green' ? 'bg-green-500' :
                                      strength.color === 'lime' ? 'bg-lime-500' :
                                      strength.color === 'yellow' ? 'bg-yellow-500' :
                                      strength.color === 'orange' ? 'bg-orange-500' :
                                      'bg-red-500'
                                    }`}
                                    style={{ width: `${strength.percentage}%` }}
                                  />
                                </div>
                              </div>
                              
                              {/* Requirements Checklist */}
                              <div className="bg-slate-900 rounded-lg p-3 space-y-2">
                                <p className="text-xs font-medium text-slate-300 mb-2">Requirements:</p>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasMinLength ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasMinLength ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>8+ characters</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasUppercase ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasUppercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Uppercase (A-Z)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasLowercase ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasLowercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Lowercase (a-z)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasNumber ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasNumber ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Number (0-9)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasSymbol ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasSymbol ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Symbol (!@#$%)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.noRepeating ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.noRepeating ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>No repeats</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Service Name *</label>
                        <input
                          type="text"
                          placeholder="e.g., Gmail, Facebook, GitHub"
                          value={newPassword.website}
                          onChange={(e) =>
                            setNewPassword({
                              ...newPassword,
                              website: e.target.value,
                            })
                          }
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Encryption Algorithm</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['bcrypt', 'argon2', 'scrypt'].map((algo) => (
                            <button
                              key={algo}
                              onClick={() =>
                                setNewPassword({
                                  ...newPassword,
                                  algorithm: algo,
                                })
                              }
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                newPassword.algorithm === algo
                                  ? 'bg-cyan-500 text-slate-900'
                                  : 'bg-slate-700 hover:bg-slate-600'
                              }`}
                            >
                              {algo}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setShowAddPassword(false)}
                          className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={addPassword}
                          className="flex-1 bg-cyan-500 hover:bg-cyan-600 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Password Modal */}
              {showEditPassword && editingPassword && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-4">Edit Password</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Service Name</label>
                        <input
                          type="text"
                          placeholder="Enter service name"
                          value={editingPassword.name}
                          onChange={(e) =>
                            setEditingPassword({
                              ...editingPassword,
                              name: e.target.value,
                            })
                          }
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Username</label>
                        <input
                          type="text"
                          placeholder="Enter username"
                          value={editingPassword.username}
                          onChange={(e) =>
                            setEditingPassword({
                              ...editingPassword,
                              username: e.target.value,
                            })
                          }
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Website</label>
                        <input
                          type="text"
                          placeholder="Enter website"
                          value={editingPassword.website}
                          onChange={(e) =>
                            setEditingPassword({
                              ...editingPassword,
                              website: e.target.value,
                            })
                          }
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Password</label>
                        <input
                          type="text"
                          placeholder="Enter password"
                          value={editingPassword.password}
                          onChange={(e) =>
                            setEditingPassword({
                              ...editingPassword,
                              password: e.target.value,
                            })
                          }
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        
                        {/* Real-time Password Strength Indicator for Edit */}
                        {editingPassword.password && (() => {
                          const strength = checkPasswordStrength(editingPassword.password);
                          const requirements = getPasswordRequirements(editingPassword.password);
                          
                          return (
                            <div className="mt-3 space-y-3">
                              {/* Strength Bar */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-slate-400">Password Strength</span>
                                  <span className={`font-semibold ${
                                    strength.color === 'emerald' ? 'text-emerald-400' :
                                    strength.color === 'green' ? 'text-green-400' :
                                    strength.color === 'lime' ? 'text-lime-400' :
                                    strength.color === 'yellow' ? 'text-yellow-400' :
                                    strength.color === 'orange' ? 'text-orange-400' :
                                    'text-red-400'
                                  }`}>
                                    {strength.percentage}% - {strength.label}
                                  </span>
                                </div>
                                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${
                                      strength.color === 'emerald' ? 'bg-emerald-500' :
                                      strength.color === 'green' ? 'bg-green-500' :
                                      strength.color === 'lime' ? 'bg-lime-500' :
                                      strength.color === 'yellow' ? 'bg-yellow-500' :
                                      strength.color === 'orange' ? 'bg-orange-500' :
                                      'bg-red-500'
                                    }`}
                                    style={{ width: `${strength.percentage}%` }}
                                  />
                                </div>
                              </div>
                              
                              {/* Requirements Checklist */}
                              <div className="bg-slate-900 rounded-lg p-3 space-y-2">
                                <p className="text-xs font-medium text-slate-300 mb-2">Requirements:</p>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasMinLength ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasMinLength ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>8+ characters</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasUppercase ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasUppercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Uppercase (A-Z)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasLowercase ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasLowercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Lowercase (a-z)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasNumber ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasNumber ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Number (0-9)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.hasSymbol ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.hasSymbol ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>Symbol (!@#$%)</span>
                                  </div>
                                  <div className={`flex items-center gap-1.5 ${
                                    requirements.noRepeating ? 'text-green-400' : 'text-slate-500'
                                  }`}>
                                    {requirements.noRepeating ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    <span>No repeats</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Encryption Algorithm</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['bcrypt', 'argon2', 'scrypt'].map((algo) => (
                            <button
                              key={algo}
                              onClick={() =>
                                setEditingPassword({
                                  ...editingPassword,
                                  algorithm: algo,
                                })
                              }
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                editingPassword.algorithm === algo
                                  ? 'bg-cyan-500 text-slate-900'
                                  : 'bg-slate-700 hover:bg-slate-600'
                              }`}
                            >
                              {algo}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setShowEditPassword(false);
                            setEditingPassword(null);
                          }}
                          className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={updatePassword}
                          className="flex-1 bg-cyan-500 hover:bg-cyan-600 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Delete Confirmation Modal */}
              {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-md">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <AlertCircle className="w-6 h-6 text-red-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Delete Password?</h3>
                        <p className="text-sm text-slate-400">
                          Are you sure you want to delete this password? This action cannot be undone.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={cancelDelete}
                        className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={confirmDelete}
                        className="flex-1 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Password List */}
              <div className="space-y-3">
                {loading ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-slate-400">Loading passwords...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                    <p className="text-red-400 mb-2">{error}</p>
                    <button
                      onClick={() => window.location.reload()}
                      className="text-cyan-400 hover:text-cyan-300 text-sm"
                    >
                      Try Again
                    </button>
                  </div>
                ) : filteredPasswords.length === 0 ? (
                  <div className="text-center py-12">
                    <Lock className="w-12 h-12 text-slate-600 mx-auto mb-3 opacity-50" />
                    <p className="text-slate-400">No passwords found</p>
                    {searchQuery && (
                      <p className="text-slate-500 text-sm mt-2">Try adjusting your search</p>
                    )}
                  </div>
                ) : (
                  filteredPasswords.map((pwd) => {
                  const isVisible = visiblePasswords.has(pwd.id);
                  const strength = checkPasswordStrength(pwd.password);

                  return (
                    <div
                      key={pwd.id}
                      className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-lg flex items-center justify-center">
                            <Lock className="w-6 h-6 text-cyan-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold">{pwd.name}</h4>
                              {pwd.isSaved && (
                                <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                                  ✓ Saved
                                </span>
                              )}
                              {pwd.isupdatepassword && (
                                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full animate-pulse">
                                  Updated
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-400">
                              {pwd.website}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-xs font-medium px-2 py-1 rounded-full ${
                              strength.score >= 4
                                ? 'bg-green-500/20 text-green-300'
                                : strength.score >= 3
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : 'bg-orange-500/20 text-orange-300'
                            }`}
                          >
                            {strength.label}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 mb-3">
                        <div className="text-sm">
                          <p className="text-slate-400 mb-1">Username</p>
                          <p className="font-mono text-slate-200">
                            {pwd.username}
                          </p>
                        </div>
                        <div className="text-sm">
                          <p className="text-slate-400 mb-1">Password</p>
                          <div className="flex items-center gap-2">
                            <p className="font-mono text-slate-200 flex-1">
                              {isVisible ? pwd.password : '••••••••••••'}
                            </p>
                            <button
                              onClick={() =>
                                togglePasswordVisibility(pwd.id)
                              }
                              className="p-2 hover:bg-slate-700 rounded transition-colors"
                            >
                              {isVisible ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                        {(pwd.bcryptpass || pwd.argon2pass || pwd.cryptojspass) && (
                          <div className="text-sm mt-3">
                            <p className="text-slate-400 mb-1">Stored Hashes</p>
                            <div className="space-y-2">
                              {pwd.bcryptpass && (
                                <div className="bg-slate-900 rounded p-2 border border-slate-800">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-slate-400">bcrypt</span>
                                    <button
                                      onClick={() => copyToClipboard(pwd.bcryptpass!, `${pwd.id}-bcrypt`)}
                                      className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                  <code className="text-xs font-mono break-all text-slate-200">{pwd.bcryptpass}</code>
                                </div>
                              )}
                              {pwd.argon2pass && (
                                <div className="bg-slate-900 rounded p-2 border border-slate-800">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-slate-400">argon2id</span>
                                    <button
                                      onClick={() => copyToClipboard(pwd.argon2pass!, `${pwd.id}-argon2`)}
                                      className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                  <code className="text-xs font-mono break-all text-slate-200">{pwd.argon2pass}</code>
                                </div>
                              )}
                              {pwd.cryptojspass && (
                                <div className="bg-slate-900 rounded p-2 border border-slate-800">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-slate-400">CryptoJS (SHA-256)</span>
                                    <button
                                      onClick={() => copyToClipboard(pwd.cryptojspass!, `${pwd.id}-sha256`)}
                                      className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                  <code className="text-xs font-mono break-all text-slate-200">{pwd.cryptojspass}</code>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            copyToClipboard(pwd.password, pwd.id)
                          }
                          className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 px-3 py-2 rounded transition-colors text-sm"
                        >
                          <Copy className="w-4 h-4" />
                          {copied === pwd.id ? 'Copied!' : 'Copy Password'}
                        </button>
                        <button
                          onClick={() => openEditPassword(pwd)}
                          className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded transition-colors text-sm flex items-center gap-1"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => openDeleteConfirm(pwd.id)}
                          className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded transition-colors text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
                )}

              </div>
            </div>
          )}

          {/* Password Generator */}
          {activeTab === 'generator' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-8 backdrop-blur">
                <div className="mb-6">
                  <p className="text-slate-400 text-sm mb-2">Generated Password</p>
                  <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg p-4">
                    <code className="flex-1 font-mono text-lg text-cyan-400 break-all">
                      {generatedPassword}
                    </code>
                    <button
                      onClick={() =>
                        copyToClipboard(generatedPassword, 'gen')
                      }
                      className="p-2 hover:bg-slate-700 rounded transition-colors flex-shrink-0"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium">
                        Password Length
                      </label>
                      <span className="text-cyan-400 font-mono">
                        {passwordLength}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="8"
                      max="32"
                      value={passwordLength}
                      onChange={(e) =>
                        setPasswordLength(parseInt(e.target.value))
                      }
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeNumbers}
                      onChange={(e) => setIncludeNumbers(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm">Include Numbers</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSymbols}
                      onChange={(e) => setIncludeSymbols(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm">Include Symbols</span>
                  </label>
                </div>

                <button
                  onClick={generatePassword}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 px-6 py-3 rounded-lg font-semibold transition-all"
                >
                  Generate Password
                </button>
              </div>
            </div>
          )}

          {/* Strength Checker */}
          {activeTab === 'strength' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-8 backdrop-blur">
                <label className="block text-sm font-medium mb-3">
                  Enter Password to Check
                </label>
                <input
                  type="password"
                  placeholder="Enter your password..."
                  value={comparePass1}
                  onChange={(e) => setComparePass1(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 mb-6"
                />

                {comparePass1 && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">
                          Strength Score
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            strength1.color === 'red'
                              ? 'text-red-400'
                              : strength1.color === 'orange'
                                ? 'text-orange-400'
                                : strength1.color === 'yellow'
                                  ? 'text-yellow-400'
                                  : strength1.color === 'lime'
                                    ? 'text-lime-400'
                                    : strength1.color === 'green'
                                      ? 'text-green-400'
                                      : 'text-emerald-400'
                          }`}
                        >
                          {strength1.label}
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            strength1.color === 'red'
                              ? 'bg-red-500'
                              : strength1.color === 'orange'
                                ? 'bg-orange-500'
                                : strength1.color === 'yellow'
                                  ? 'bg-yellow-500'
                                  : strength1.color === 'lime'
                                    ? 'bg-lime-500'
                                    : strength1.color === 'green'
                                      ? 'bg-green-500'
                                      : 'bg-emerald-500'
                          }`}
                          style={{ width: `${strength1.percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="bg-slate-900 rounded-lg p-4 space-y-2">
                      <h4 className="font-medium text-sm mb-3">Criteria</h4>
                      {[
                        {
                          label: 'At least 8 characters',
                          met: comparePass1.length >= 8,
                        },
                        {
                          label: 'At least 12 characters',
                          met: comparePass1.length >= 12,
                        },
                        {
                          label: 'Lowercase letters',
                          met: /[a-z]/.test(comparePass1),
                        },
                        {
                          label: 'Uppercase letters',
                          met: /[A-Z]/.test(comparePass1),
                        },
                        {
                          label: 'Numbers',
                          met: /[0-9]/.test(comparePass1),
                        },
                        {
                          label: 'Special characters',
                          met: /[^a-zA-Z0-9]/.test(comparePass1),
                        },
                      ].map((criterion, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-sm"
                        >
                          {criterion.met ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <X className="w-4 h-4 text-slate-500" />
                          )}
                          <span
                            className={
                              criterion.met
                                ? 'text-slate-300'
                                : 'text-slate-500'
                            }
                          >
                            {criterion.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Compare Passwords */}
          {activeTab === 'compare' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-8 backdrop-blur">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium">
                        Password 1
                      </label>
                      <select
                        value={selectedPassword1}
                        onChange={(e) => handlePasswordSelection(e.target.value, '1')}
                        className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs"
                      >
                        <option value="">Select from saved passwords</option>
                        {passwords.map((pwd) => (
                          <option key={pwd.id} value={pwd.id}>
                            {pwd.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="password"
                      placeholder="Enter first password..."
                      value={comparePass1}
                      onChange={(e) => setComparePass1(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium">
                        Password 2
                      </label>
                      <select
                        value={selectedPassword2}
                        onChange={(e) => handlePasswordSelection(e.target.value, '2')}
                        className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs"
                      >
                        <option value="">Select from saved passwords</option>
                        {passwords.map((pwd) => (
                          <option key={pwd.id} value={pwd.id}>
                            {pwd.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="password"
                      placeholder="Enter second password..."
                      value={comparePass2}
                      onChange={(e) => setComparePass2(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {comparePass1 && comparePass2 && (
                  <div className="space-y-6">
                    {/* Match Status */}
                

                    {/* Visual Strength Comparison with Doughnut Charts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Password 1 */}
                      <div className="bg-slate-900 rounded-lg p-6">
                        <h4 className="font-semibold mb-4 text-center">Password 1</h4>
                        
                        {/* Doughnut Chart */}
                        <div className="relative w-48 h-48 mx-auto mb-6">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="96"
                              cy="96"
                              r="80"
                              fill="none"
                              stroke="#1e293b"
                              strokeWidth="24"
                            />
                            <circle
                              cx="96"
                              cy="96"
                              r="80"
                              fill="none"
                              stroke={
                                strength1.color === 'red' ? '#ef4444' :
                                strength1.color === 'orange' ? '#f97316' :
                                strength1.color === 'yellow' ? '#eab308' :
                                strength1.color === 'lime' ? '#84cc16' :
                                strength1.color === 'green' ? '#22c55e' : '#10b981'
                              }
                              strokeWidth="24"
                              strokeDasharray={`${(strength1.percentage / 100) * 502.4} 502.4`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <p className="text-3xl font-bold">{strength1.percentage}%</p>
                            <p className={`text-sm font-medium ${
                              strength1.color === 'red' ? 'text-red-400' :
                              strength1.color === 'orange' ? 'text-orange-400' :
                              strength1.color === 'green' ? 'text-green-400' : 'text-blue-400'
                            }`}>
                              {strength1.label}
                            </p>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400">Length</span>
                            <span className="font-medium">{complexity1.length} chars</span>
                          </div>
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400">Unique Characters</span>
                            <span className="font-medium">{complexity1.uniqueChars}</span>
                          </div>
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400">Entropy</span>
                            <span className="font-medium">{complexity1.entropy} bits</span>
                          </div>
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              Time to Crack
                            </span>
                            <span className="font-medium text-cyan-400">{timeToCrack1}</span>
                          </div>
                        </div>

                        {/* Character Types */}
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <div className={`p-2 rounded ${complexity1.hasLowercase ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Lowercase</p>
                            <p className={`font-medium ${complexity1.hasLowercase ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity1.hasLowercase ? '✓' : '✗'}
                            </p>
                          </div>
                          <div className={`p-2 rounded ${complexity1.hasUppercase ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Uppercase</p>
                            <p className={`font-medium ${complexity1.hasUppercase ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity1.hasUppercase ? '✓' : '✗'}
                            </p>
                          </div>
                          <div className={`p-2 rounded ${complexity1.hasNumbers ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Numbers</p>
                            <p className={`font-medium ${complexity1.hasNumbers ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity1.hasNumbers ? '✓' : '✗'}
                            </p>
                          </div>
                          <div className={`p-2 rounded ${complexity1.hasSpecial ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Special</p>
                            <p className={`font-medium ${complexity1.hasSpecial ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity1.hasSpecial ? '✓' : '✗'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Password 2 */}
                      <div className="bg-slate-900 rounded-lg p-6">
                        <h4 className="font-semibold mb-4 text-center">Password 2</h4>
                        
                        {/* Doughnut Chart */}
                        <div className="relative w-48 h-48 mx-auto mb-6">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="96"
                              cy="96"
                              r="80"
                              fill="none"
                              stroke="#1e293b"
                              strokeWidth="24"
                            />
                            <circle
                              cx="96"
                              cy="96"
                              r="80"
                              fill="none"
                              stroke={
                                strength2.color === 'red' ? '#ef4444' :
                                strength2.color === 'orange' ? '#f97316' :
                                strength2.color === 'yellow' ? '#eab308' :
                                strength2.color === 'lime' ? '#84cc16' :
                                strength2.color === 'green' ? '#22c55e' : '#10b981'
                              }
                              strokeWidth="24"
                              strokeDasharray={`${(strength2.percentage / 100) * 502.4} 502.4`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <p className="text-3xl font-bold">{strength2.percentage}%</p>
                            <p className={`text-sm font-medium ${
                              strength2.color === 'red' ? 'text-red-400' :
                              strength2.color === 'orange' ? 'text-orange-400' :
                              strength2.color === 'green' ? 'text-green-400' : 'text-blue-400'
                            }`}>
                              {strength2.label}
                            </p>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400">Length</span>
                            <span className="font-medium">{complexity2.length} chars</span>
                          </div>
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400">Unique Characters</span>
                            <span className="font-medium">{complexity2.uniqueChars}</span>
                          </div>
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400">Entropy</span>
                            <span className="font-medium">{complexity2.entropy} bits</span>
                          </div>
                          <div className="flex items-center justify-between py-2 border-b border-slate-800">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              Time to Crack
                            </span>
                            <span className="font-medium text-cyan-400">{timeToCrack2}</span>
                          </div>
                        </div>

                        {/* Character Types */}
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <div className={`p-2 rounded ${complexity2.hasLowercase ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Lowercase</p>
                            <p className={`font-medium ${complexity2.hasLowercase ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity2.hasLowercase ? '✓' : '✗'}
                            </p>
                          </div>
                          <div className={`p-2 rounded ${complexity2.hasUppercase ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Uppercase</p>
                            <p className={`font-medium ${complexity2.hasUppercase ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity2.hasUppercase ? '✓' : '✗'}
                            </p>
                          </div>
                          <div className={`p-2 rounded ${complexity2.hasNumbers ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Numbers</p>
                            <p className={`font-medium ${complexity2.hasNumbers ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity2.hasNumbers ? '✓' : '✗'}
                            </p>
                          </div>
                          <div className={`p-2 rounded ${complexity2.hasSpecial ? 'bg-green-500/20' : 'bg-slate-800'}`}>
                            <p className="text-xs text-slate-400">Special</p>
                            <p className={`font-medium ${complexity2.hasSpecial ? 'text-green-400' : 'text-slate-500'}`}>
                              {complexity2.hasSpecial ? '✓' : '✗'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Password Differences */}
                    {!passwordsMatch && (
                      <div className="bg-slate-900 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Password Differences</h4>
                          <button
                            onClick={() => setShowPasswordDiff(!showPasswordDiff)}
                            className="text-cyan-400 hover:text-cyan-300 text-sm"
                          >
                            {showPasswordDiff ? 'Hide' : 'Show'} Differences
                          </button>
                        </div>
                        
                        {showPasswordDiff && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <p className="text-xs text-slate-400">Password 1:</p>
                              <div className="font-mono text-sm bg-slate-800 p-3 rounded border">
                                {renderPasswordWithDifferences(comparePass1, true)}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <p className="text-xs text-slate-400">Password 2:</p>
                              <div className="font-mono text-sm bg-slate-800 p-3 rounded border">
                                {renderPasswordWithDifferences(comparePass2, false)}
                              </div>
                            </div>
                            
                            {/* Difference Legend */}
                            <div className="flex gap-4 text-xs">
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-yellow-500/30 rounded"></div>
                                <span className="text-slate-400">Different</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-500/30 rounded"></div>
                                <span className="text-slate-400">Added</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-red-500/30 rounded"></div>
                                <span className="text-slate-400">Removed</span>
                              </div>
                            </div>
                            
                            {/* Detailed Differences */}
                            <div className="space-y-2">
                              <h5 className="text-sm font-medium">Detailed Analysis:</h5>
                              <div className="space-y-1 text-xs max-h-40 overflow-y-auto">
                                {getPasswordDifferences(comparePass1, comparePass2).map((diff, i) => (
                                  <div key={i} className="text-slate-400">
                                    Position {diff.position + 1}: 
                                    {diff.type === 'substitution' && ` "${diff.char1}" → "${diff.char2}"`}
                                    {diff.type === 'addition' && ` Added "${diff.char2}"`}
                                    {diff.type === 'deletion' && ` Removed "${diff.char1}"`}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Strength Comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-900 rounded-lg p-4">
                        <p className="text-xs text-slate-400 mb-2">Password 1 Strength</p>
                        <p className={`font-semibold text-sm mb-2 ${
                          strength1.color === 'red' ? 'text-red-400' :
                          strength1.color === 'orange' ? 'text-orange-400' :
                          strength1.color === 'green' ? 'text-green-400' : 'text-blue-400'
                        }`}>
                          {strength1.label}
                        </p>
                        <div className="w-full bg-slate-800 rounded-full h-2">
                          <div
                            className={`h-full rounded-full transition-all ${
                              strength1.color === 'red' ? 'bg-red-500' :
                              strength1.color === 'orange' ? 'bg-orange-500' :
                              strength1.color === 'green' ? 'bg-green-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${strength1.percentage}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Length: {comparePass1.length} chars</p>
                      </div>
                      
                      <div className="bg-slate-900 rounded-lg p-4">
                        <p className="text-xs text-slate-400 mb-2">Password 2 Strength</p>
                        <p className={`font-semibold text-sm mb-2 ${
                          strength2.color === 'red' ? 'text-red-400' :
                          strength2.color === 'orange' ? 'text-orange-400' :
                          strength2.color === 'green' ? 'text-green-400' : 'text-blue-400'
                        }`}>
                          {strength2.label}
                        </p>
                        <div className="w-full bg-slate-800 rounded-full h-2">
                          <div
                            className={`h-full rounded-full transition-all ${
                              strength2.color === 'red' ? 'bg-red-500' :
                              strength2.color === 'orange' ? 'bg-orange-500' :
                              strength2.color === 'green' ? 'bg-green-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${strength2.percentage}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Length: {comparePass2.length} chars</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* User Profile */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-slate-700 rounded-lg p-8 backdrop-blur">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold">John Doe</h3>
                  <p className="text-slate-400">john.doe@example.com</p>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="bg-slate-900 rounded-lg p-4">
                    <p className="text-xs text-slate-400 mb-1">Member Since</p>
                    <p className="font-medium">January 15, 2024</p>
                  </div>
                  <div className="bg-slate-900 rounded-lg p-4">
                    <p className="text-xs text-slate-400 mb-1">Total Passwords</p>
                    <p className="font-medium text-cyan-400">
                      {passwords.length}
                    </p>
                  </div>
                  <div className="bg-slate-900 rounded-lg p-4">
                    <p className="text-xs text-slate-400 mb-1">Last Updated</p>
                    <p className="font-medium">
                      {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Security Settings</h4>
                  <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm">
                      Enable two-factor authentication
                    </span>
                  </label>
                  <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm">
                      Require authentication on app launch
                    </span>
                  </label>
                  <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm">Email me security alerts</span>
                  </label>
                </div>

                <button className="w-full mt-8 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-6 py-2 rounded-lg font-medium transition-colors">
                  Change Password
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Page;
