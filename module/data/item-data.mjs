const { fields } = foundry.data;

export class ShadowlordsWeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      damage: new fields.StringField({ initial: "1d6" }),
      damageType: new fields.StringField({ initial: "" }),
      weaponType: new fields.StringField({ initial: "melee", choices: ["melee", "ranged"] }),
      requiredSkill: new fields.StringField({ initial: "" }),
      cost: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
      equipped: new fields.BooleanField({ initial: false })
    };
  }
}

export class ShadowlordsArmorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      defenseBonus: new fields.NumberField({ initial: 1, integer: true }),
      reductionFormula: new fields.StringField({ initial: "1d3+3" }),
      durability: new fields.SchemaField({
        value: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
        max: new fields.NumberField({ initial: 0, integer: true, min: 0 })
      }),
      protectionTypes: new fields.SchemaField({
        slashing: new fields.BooleanField({ initial: false }),
        piercing: new fields.BooleanField({ initial: false }),
        bludgeoning: new fields.BooleanField({ initial: false }),
        occult: new fields.BooleanField({ initial: false })
      }),
      specialProtection: new fields.StringField({ initial: "" }),
      cost: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
      equipped: new fields.BooleanField({ initial: false })
    };
  }
}

export class ShadowlordsAbilityData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      effect: new fields.StringField({ initial: "" })
    };
  }
}

export class ShadowlordsSpellData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      cost: new fields.NumberField({ initial: 1, integer: true, min: 0 }),
      effect: new fields.StringField({ initial: "" })
    };
  }
}

export class ShadowlordsGearData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      quantity: new fields.NumberField({ initial: 1, integer: true, min: 0 }),
      cost: new fields.NumberField({ initial: 0, integer: true, min: 0 })
    };
  }
}

export class ShadowlordsOriginData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      skills: new fields.StringField({ initial: "" })
    };
  }
}

export class ShadowlordsOccupationData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new fields.HTMLField({ initial: "" }),
      startingWeapon: new fields.StringField({ initial: "" }),
      skills: new fields.StringField({ initial: "" })
    };
  }
}
