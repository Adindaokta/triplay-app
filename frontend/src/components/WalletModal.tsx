import React, { useState } from 'react';
import { formatRupiah } from '../utils/bookingRules';
import { X, Wallet, ArrowUpRight, ArrowDownLeft, Plus, CheckCircle2 } from 'lucide-react';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
  onTopUp: (amount: number) => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose, balance, onTopUp }) => {
  if (!isOpen) return null;

  const [topUpAmount, setTopUpAmount] = useState<number>(200000);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleDoTopUp = () => {
    onTopUp(topUpAmount);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Dompet Triplay</h2>
              <p className="text-xs text-neutral-400">Saldo Saya & Riwayat Transaksi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BALANCE CARD */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-neutral-900 border border-emerald-500/30 mb-6">
          <span className="text-xs text-emerald-300 font-bold uppercase">Saldo Aktif</span>
          <div className="text-3xl font-black text-white mt-1">{formatRupiah(balance)}</div>
          <p className="text-[11px] text-neutral-400 mt-1">Dapat digunakan langsung untuk booking instan tanpa transfer.</p>
        </div>

        {/* TOP UP SIMULATOR */}
        <div className="space-y-4 mb-6">
          <div className="text-xs font-bold text-white uppercase tracking-wider">Isi Ulang Saldo (Top-Up)</div>
          <div className="grid grid-cols-3 gap-2">
            {[100000, 200000, 500000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTopUpAmount(amt)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                  topUpAmount === amt
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                }`}
              >
                {formatRupiah(amt)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDoTopUp}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Top Up {formatRupiah(topUpAmount)}</span>
          </button>

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Top-Up berhasil! Saldo Anda telah bertambah.</span>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-white/10 text-neutral-300 text-xs font-bold hover:bg-white/15 transition"
        >
          Tutup
        </button>
      </div>
    </div>
  );
};
