const { fields } = foundry.data;

export class ShadowlordsCharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      origin: new fields.StringField({ initial: "" }),
      occupation: new fields.StringField({ initial: "" }),
      attributes: new fields.SchemaField({
        str: new fields.SchemaField({ value: new fields.NumberField({ initial: 10, integer: true, min: 3, max: 18 }), mod: new fields.NumberField({ initial: 0, integer: true }) }),
        agi: new fields.SchemaField({ value: new fields.NumberField({ initial: 10, integer: true, min: 3, max: 18 }), mod: new fields.NumberField({ initial: 0, integer: true }) }),
        hlt: new fields.SchemaField({ value: new fields.NumberField({ initial: 10, integer: true, min: 3, max: 18 }), mod: new fields.NumberField({ initial: 0, integer: true }) }),
        int: new fields.SchemaField({ value: new fields.NumberField({ initial: 10, integer: true, min: 3, max: 18 }), mod: new fields.NumberField({ initial: 0, integer: true }) }),
        wis: new fields.SchemaField({ value: new fields.NumberField({ initial: 10, integer: true, min: 3, max: 18 }), mod: new fields.NumberField({ initial: 0, integer: true }) }),
        per: new fields.SchemaField({ value: new fields.NumberField({ initial: 10, integer: true, min: 3, max: 18 }), mod: new fields.NumberField({ initial: 0, integer: true }) })
      }),
      health: new fields.SchemaField({
        value: new fields.NumberField({ initial: 10, integer: true, min: 0 }),
        max: new fields.NumberField({ initial: 10, integer: true, min: 0 })
      }),
      defense: new fields.SchemaField({
        value: new fields.NumberField({ initial: 10, integer: true })
      }),
      stability: new fields.SchemaField({
        value: new fields.NumberField({ initial: 10, integer: true, min: 0 }),
        max: new fields.NumberField({ initial: 10, integer: true, min: 0 })
      }),
      attunement: new fields.SchemaField({
        value: new fields.NumberField({ initial: 0, integer: true, min: 0 })
      }),
      xp: new fields.SchemaField({
        value: new fields.NumberField({ initial: 0, integer: true, min: 0 })
      })
    };
  }

  prepareDerivedData() {
    const data = this;
    // Calculate modifiers from attributes
    for ( let [key, attr] of Object.entries(data.attributes) ) {
      if (attr.value <= 12) attr.mod = 0;
      else if (attr.value <= 15) attr.mod = 1;
      else attr.mod = 2;
    }
    // Calculate Base Defense: 10 + AGI Mod
    data.defense.value = 10 + data.attributes.agi.mod;
  }
}

export class ShadowlordsMonsterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      health: new fields.SchemaField({
        value: new fields.NumberField({ initial: 10, integer: true, min: 0 }),
        max: new fields.NumberField({ initial: 10, integer: true, min: 0 })
      }),
      defense: new fields.SchemaField({
        value: new fields.NumberField({ initial: 10, integer: true })
      }),
      attacks: new fields.HTMLField({ initial: "" }),
      description: new fields.HTMLField({ initial: "" })
    };
  }
}
