import { PanelSection } from 'millennium';

export function SettingsContent() {
	return (
		<PanelSection title="What's New">
			<p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, opacity: 0.85 }}>
				The What&apos;s New section is hidden from the Steam Library home page. Disable this plugin to show it again.
			</p>
		</PanelSection>
	);
}
