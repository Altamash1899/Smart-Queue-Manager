"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { serviceAPI, type Service } from "@/lib/api";

function ServicesManagementContent() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [prefix, setPrefix] = useState("");
  const [avgMinutes, setAvgMinutes] = useState("5");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadServices = async () => {
    try {
      const res = await serviceAPI.getAll(true);
      setServices(res.data);
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrefix("");
    setAvgMinutes("5");
    setEditId(null);
    setShowForm(false);
    setError("");
  };

  const handleEdit = (service: Service) => {
    setName(service.serviceName);
    setDescription(service.description);
    setPrefix(service.tokenPrefix);
    setAvgMinutes(String(service.avgServiceMinutes ?? 5));
    setEditId(service.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    const parsedMinutes = Number(avgMinutes);
    if (!name || !prefix) {
      setError("Name and prefix are required.");
      return;
    }
    if (!Number.isInteger(parsedMinutes) || parsedMinutes < 1) {
      setError("Average service time must be a whole number of at least 1 minute.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editId) {
        await serviceAPI.update(editId, {
          serviceName: name,
          description,
          tokenPrefix: prefix,
          avgServiceMinutes: parsedMinutes,
        });
      } else {
        await serviceAPI.create({
          serviceName: name,
          description,
          tokenPrefix: prefix,
          avgServiceMinutes: parsedMinutes,
        });
      }
      resetForm();
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service: Service) => {
    setError("");
    try {
      // The update endpoint replaces name/description/prefix, so send the full payload
      await serviceAPI.update(service.id, {
        serviceName: service.serviceName,
        description: service.description,
        tokenPrefix: service.tokenPrefix,
        avgServiceMinutes: service.avgServiceMinutes,
        active: !service.active,
      });
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update service.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this service?")) return;
    try {
      await serviceAPI.delete(id);
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  };

  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-start justify-between mb-12"
          >
            <div>
              <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
                Configuration
              </p>
              <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Services</h1>
            </div>
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? "Cancel" : "Add service"}
            </Button>
          </motion.div>

          {error && (
            <div role="alert" className="mb-6 p-3 bg-terracotta/10 dark:bg-terracotta/15 border border-terracotta/20 dark:border-terracotta/30 rounded-[var(--radius-sm)] text-sm text-terracotta max-w-xl">
              {error}
            </div>
          )}

          {/* Add/Edit Form */}
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mb-8"
            >
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-4">
                    {editId ? "Edit service" : "New service"}
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <Input
                      label="Service name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Cash Counter"
                    />
                    <Input
                      label="Description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Brief description"
                    />
                    <Input
                      label="Token prefix"
                      value={prefix}
                      onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                      placeholder="e.g. B"
                      maxLength={2}
                    />
                    <Input
                      label="Avg. service time (min)"
                      type="number"
                      min={1}
                      step={1}
                      value={avgMinutes}
                      onChange={(e) => setAvgMinutes(e.target.value)}
                      placeholder="e.g. 5"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? "Saving..." : editId ? "Update" : "Create"}
                    </Button>
                    <Button variant="ghost" onClick={resetForm}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-warm-gray-dark dark:border-[#3a3632]">
                        <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Prefix
                        </th>
                        <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Name
                        </th>
                        <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Description
                        </th>
                        <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Avg. time
                        </th>
                        <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Status
                        </th>
                        <th className="text-right py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((service) => (
                        <tr
                          key={service.id}
                          className="border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0"
                        >
                          <td className="py-4 px-5 font-display text-2xl text-terracotta/60 dark:text-terracotta/50">
                            {service.tokenPrefix}
                          </td>
                          <td className="py-4 px-5 font-medium text-charcoal dark:text-[#e8e4de]">
                            {service.serviceName}
                          </td>
                          <td className="py-4 px-5 text-charcoal-light dark:text-[#b0a99f]">
                            {service.description}
                          </td>
                          <td className="py-4 px-5 text-charcoal-light dark:text-[#b0a99f] whitespace-nowrap">
                            {service.avgServiceMinutes ?? 5} min
                          </td>
                          <td className="py-4 px-5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-[var(--radius-full)] ${
                                service.active
                                  ? "bg-sage/15 text-sage-dark border border-sage/30"
                                  : "bg-charcoal/10 dark:bg-[#b0a99f]/10 text-charcoal-light dark:text-[#b0a99f] border border-charcoal/20 dark:border-[#b0a99f]/20"
                              }`}
                            >
                              {service.active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleActive(service)}
                              >
                                {service.active ? "Deactivate" : "Activate"}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(service)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(service.id)}
                                className="text-terracotta hover:text-terracotta-dark"
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </main>
    </>
  );
}

export default function ServicesManagementPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <ServicesManagementContent />
    </ProtectedRoute>
  );
}
