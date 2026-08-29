"use client";

import { Accessibility, AudioLines, Gamepad2, MonitorCog } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRealmStore, type RealmSettings } from "@/src/stores/use-realm-store";

interface SettingsDialogProps { open: boolean; onOpenChange: (open: boolean) => void; }

function VolumeRow({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label className="setting-slider"><span>{label}<b>{value}%</b></span><Slider value={[value]} max={100} step={1} onValueChange={(values) => onChange(values[0])} /></label>;
}

function ToggleRow({ label, description, checked, onCheckedChange }: { label: string; description: string; checked: boolean; onCheckedChange: (value: boolean) => void }) {
  return <label className="setting-toggle"><span><b>{label}</b><small>{description}</small></span><Switch checked={checked} onCheckedChange={onCheckedChange} /></label>;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const settings = useRealmStore((state) => state.settings);
  const update = useRealmStore((state) => state.updateSettings);
  const set = <K extends keyof RealmSettings>(key: K, value: RealmSettings[K]) => update({ [key]: value });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="settings-dialog" showCloseButton>
        <DialogHeader><DialogTitle>System Configuration</DialogTitle><DialogDescription>Preferences are stored locally on this device.</DialogDescription></DialogHeader>
        <Tabs defaultValue="audio" className="settings-tabs">
          <TabsList className="settings-tab-list">
            <TabsTrigger value="audio"><AudioLines />Audio</TabsTrigger>
            <TabsTrigger value="graphics"><MonitorCog />Graphics</TabsTrigger>
            <TabsTrigger value="gameplay"><Gamepad2 />Gameplay</TabsTrigger>
            <TabsTrigger value="accessibility"><Accessibility />Access</TabsTrigger>
          </TabsList>
          <TabsContent value="audio" className="settings-panel">
            <VolumeRow label="Master" value={settings.master} onChange={(value) => set("master", value)} />
            <VolumeRow label="Music" value={settings.music} onChange={(value) => set("music", value)} />
            <VolumeRow label="SFX" value={settings.sfx} onChange={(value) => set("sfx", value)} />
            <VolumeRow label="Ambience" value={settings.ambience} onChange={(value) => set("ambience", value)} />
            <VolumeRow label="UI sounds" value={settings.ui} onChange={(value) => set("ui", value)} />
          </TabsContent>
          <TabsContent value="graphics" className="settings-panel">
            <label className="setting-select"><span><b>Quality preset</b><small>Controls particles and background effects.</small></span><Select value={settings.quality} onValueChange={(value) => set("quality", value as RealmSettings["quality"])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["Low", "Medium", "High", "Ultra"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label>
            <ToggleRow label="Screen shake" description="Impact movement during strikes and selection." checked={settings.screenShake} onCheckedChange={(value) => set("screenShake", value)} />
            <ToggleRow label="Bloom" description="Glow around portals, signals, and neon HUDs." checked={settings.bloom} onCheckedChange={(value) => set("bloom", value)} />
            <ToggleRow label="Vignette" description="Cinematic edge shading for each Realm." checked={settings.vignette} onCheckedChange={(value) => set("vignette", value)} />
          </TabsContent>
          <TabsContent value="gameplay" className="settings-panel">
            <label className="setting-select"><span><b>Round timer</b><small>Length of each arcade run.</small></span><Select value={String(settings.gameTimer)} onValueChange={(value) => set("gameTimer", Number(value))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{[20, 30, 45].map((value) => <SelectItem key={value} value={String(value)}>{value} seconds</SelectItem>)}</SelectContent></Select></label>
            <label className="setting-select"><span><b>Roulette duration</b><small>How long the selection sequence runs.</small></span><Select value={String(settings.rouletteDuration)} onValueChange={(value) => set("rouletteDuration", Number(value))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1600">Quick</SelectItem><SelectItem value="2800">Cinematic</SelectItem><SelectItem value="4200">Extended</SelectItem></SelectContent></Select></label>
            <ToggleRow label="Allow repeats" description="Let the wheel select the previous Realm again." checked={settings.allowRepeats} onCheckedChange={(value) => set("allowRepeats", value)} />
            <ToggleRow label="Favorites only" description="Use favorites as the roulette pool when available." checked={settings.favoritesOnly} onCheckedChange={(value) => set("favoritesOnly", value)} />
          </TabsContent>
          <TabsContent value="accessibility" className="settings-panel">
            <ToggleRow label="Reduced motion" description="Shorten spins and remove nonessential motion." checked={settings.reducedMotion} onCheckedChange={(value) => set("reducedMotion", value)} />
            <ToggleRow label="Disable flashes" description="Replace bright flashes with steady cues." checked={settings.disableFlashes} onCheckedChange={(value) => set("disableFlashes", value)} />
            <ToggleRow label="High contrast" description="Increase borders and text separation." checked={settings.highContrast} onCheckedChange={(value) => set("highContrast", value)} />
            <ToggleRow label="Large UI" description="Increase important controls and HUD labels." checked={settings.largeUi} onCheckedChange={(value) => set("largeUi", value)} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
