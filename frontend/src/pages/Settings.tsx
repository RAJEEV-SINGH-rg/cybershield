import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon, Shield, Key, Bell, User, CheckCircle,
  ExternalLink, RefreshCw, Power
} from 'lucide-react';
import { api } from '@/lib/api';

export function Settings() {
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingProvider, setEditingProvider] = useState<any | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    setLoading(true);
    try {
      const data = await api.settings.getIntegrations();
      setIntegrations(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleIntegration = async (provider: any) => {
    try {
      await api.settings.updateIntegration({
        provider_type: provider.provider_type,
        provider_name: provider.provider_name,
        is_enabled: !provider.is_enabled
      });
      loadIntegrations();
    } catch (err: any) {
      alert(err.message || 'Failed to toggle integration');
    }
  };

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProvider) return;

    try {
      await api.settings.updateIntegration({
        provider_type: editingProvider.provider_type,
        provider_name: editingProvider.provider_name,
        is_enabled: true,
        api_key: apiKeyInput.trim()
      });
      setEditingProvider(null);
      setApiKeyInput('');
      loadIntegrations();
    } catch (err: any) {
      alert(err.message || 'Failed to update credentials');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4">
        <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
          <SettingsIcon className="h-6 w-6 text-[#faae33]" /> PLATFORM CONFIGURATION & INTEGRATIONS
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Configure API credentials, threat intelligence connectors, email relays, and user organization security policies.
        </p>
      </div>

      {/* User Profile & Workspace Info */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-[#faae33]" /> Authenticated Analyst Identity
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
            <div className="text-[#64748b]">ANALYST NAME</div>
            <div className="text-white font-bold mt-1">Alex Mercer</div>
          </div>
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
            <div className="text-[#64748b]">EMAIL ADDRESS</div>
            <div className="text-[#faae33] font-bold mt-1">analyst@cipherguard.ai</div>
          </div>
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
            <div className="text-[#64748b]">ORGANIZATION ROLE</div>
            <div className="text-[#10b981] font-bold mt-1">Security Analyst (RBAC Tier 2)</div>
          </div>
          <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
            <div className="text-[#64748b]">MFA STATUS</div>
            <div className="text-[#06b6d4] font-bold mt-1">Enforced (TOTP)</div>
          </div>
        </div>
      </div>

      {/* Integrations Center */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Key className="h-4 w-4 text-[#06b6d4]" /> External Threat Intel & Provider Connectors
          </h2>
          <span className="text-xs font-mono text-[#10b981] bg-[#10b981]/15 px-2 py-0.5 rounded">
            Local Fallback Active
          </span>
        </div>

        <p className="text-xs text-[#94a3b8] leading-relaxed">
          CipherGuard AI operates autonomously without mandatory third-party credentials. If external threat intelligence providers or LLM APIs are configured, safe rate-limited connectors will augment internal heuristics.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {integrations.map((provider) => {
            let parsed = {};
            try {
              parsed = JSON.parse(provider.config_masked || '{}');
            } catch {
              parsed = {};
            }

            return (
              <div
                key={provider.id}
                className="p-4 bg-[#0b0f19] rounded-xl border border-[#1f293d] space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{provider.provider_name}</span>
                    <button
                      onClick={() => handleToggleIntegration(provider)}
                      className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase transition-colors ${
                        provider.is_enabled
                          ? 'bg-[#10b981]/20 text-[#10b981]'
                          : 'bg-[#64748b]/20 text-[#64748b]'
                      }`}
                    >
                      {provider.is_enabled ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                  <div className="text-xs text-[#94a3b8] mt-1 font-mono">
                    Type: {provider.provider_type}
                  </div>
                  {(parsed as any).api_key_masked && (
                    <div className="text-[11px] font-mono text-[#64748b] mt-1">
                      Key: {(parsed as any).api_key_masked}
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-2 border-t border-[#1f293d]">
                  <button
                    onClick={() => {
                      setEditingProvider(provider);
                      setApiKeyInput('');
                    }}
                    className="text-xs font-mono text-[#faae33] hover:underline"
                  >
                    Configure Credentials
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Credential Modal */}
      {editingProvider && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1f293d] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-bold text-white uppercase flex items-center gap-2">
              <Key className="h-4 w-4 text-[#faae33]" /> Configure {editingProvider.provider_name}
            </h2>
            <p className="text-xs text-[#94a3b8]">
              Credentials are encrypted at rest using argon2id/AES-256 and never logged or exposed in client bundles.
            </p>

            <form onSubmit={handleSaveApiKey} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
                  API Key / Access Secret
                </label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Enter secret token..."
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#1f293d]">
                <button
                  type="button"
                  onClick={() => setEditingProvider(null)}
                  className="px-4 py-2 rounded-lg text-xs font-mono text-[#94a3b8] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-pill-primary text-xs py-2 px-5 font-mono font-bold"
                >
                  Save & Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
