"use client";

import { AddressForm } from "@/components/address-form";
import { Button } from "@shop/ui/components/button";
import { Card, CardContent } from "@shop/ui/components/card";
import { useAuth, type SavedAddress } from "@/lib/auth";
import { useCallback, useEffect, useState } from "react";

const addressLine = (a: SavedAddress) =>
  [a.address1, a.address2, [a.postalCode, a.city].filter(Boolean).join(" "), a.region, a.country].filter(Boolean).join(", ");

export default function AddressesPage() {
  const { adapter } = useAuth();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [adding, setAdding] = useState(false);

  const reload = useCallback(async () => {
    setAddresses(await adapter.listAddresses());
  }, [adapter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Addresses</h1>
        <Button onClick={() => setAdding((v) => !v)}>{adding ? "Close" : "Add address"}</Button>
      </div>

      {adding ? (
        <Card><CardContent className="p-4">
          <AddressForm
            submitLabel="Save address"
            onSubmit={async (values) => { await adapter.addAddress(values); await reload(); setAdding(false); }}
            onCancel={() => setAdding(false)}
          />
        </CardContent></Card>
      ) : null}

      {addresses.length === 0 && !adding ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">No saved addresses yet.</div>
      ) : (
        <ul className="flex flex-col gap-3">
          {addresses.map((a) => (
            <li key={a.id}>
              <Card><CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold">{a.label || a.name}{a.isDefault ? <span className="ml-2 rounded-full border px-2 py-0.5 text-xs">Default</span> : null}</p>
                  <p className="text-sm text-muted-foreground">{addressLine(a)}</p>
                  {a.phone ? <p className="text-xs text-muted-foreground">{a.phone}</p> : null}
                </div>
                <div className="flex gap-2">
                  {!a.isDefault ? <Button variant="outline" size="sm" onClick={async () => { await adapter.setDefaultAddress(a.id); await reload(); }}>Set default</Button> : null}
                  <Button variant="ghost" size="sm" onClick={async () => { await adapter.removeAddress(a.id); await reload(); }}>Remove</Button>
                </div>
              </CardContent></Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
