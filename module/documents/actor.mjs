export class ShadowlordsActor extends Actor {
  /** @override */
  prepareDerivedData() {
    super.prepareDerivedData();
    const systemData = this.system;
    
    // Apply armor bonus for characters
    if (this.type === "character") {
      let armorBonus = 0;
      for (let item of this.items) {
        if (item.type === "armor" && item.system.equipped) {
          armorBonus += item.system.defenseBonus || 0;
        }
      }
      systemData.defense.value += armorBonus;
    }
  }

  /** @override */
  async _preUpdate(changed, options, user) {
    await super._preUpdate(changed, options, user);

    if (this.type !== "character") return;

    // Handle Sintonia logic when Estabilidade changes
    const currentStability = this.system.stability?.value;
    const newStability = changed.system?.stability?.value;

    if (currentStability !== undefined && newStability !== undefined) {
      const delta = newStability - currentStability;
      const currentAttunement = this.system.attunement?.value || 0;

      if (delta <= -6) {
        // Gained 1 Attunement
        foundry.utils.setProperty(changed, "system.attunement.value", currentAttunement + 1);
      } else if (delta >= 6) {
        // Lost 1 Attunement
        foundry.utils.setProperty(changed, "system.attunement.value", Math.max(0, currentAttunement - 1));
      }
    }
  }
}
