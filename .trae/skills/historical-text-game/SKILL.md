---
name: "historical-text-game"
description: "Helps create historical text-based strategy games like official simulators and dynasty simulations. Invoke when user wants to build text strategy games, historical simulators, or role-playing management games."
---

# Historical Text Strategy Game Creator

This skill assists in creating immersive historical text-based strategy games, such as official simulators, dynasty simulations, and historical management games.

## Core Game Elements

### 1. Character Attribute System
Design comprehensive character stats:
- **Political Attributes**: Influence, Prestige, Reputation, Official Rank
- **Personal Attributes**: Health, Wealth, Family Status, Education
- **Skills**: Governance, Military, Diplomacy, Scholarship, Intrigue
- **Relationships**: Faction Standing, Family Ties, Political Alliances

### 2. Historical Setting Framework
- **Era Selection**: Choose specific historical period (e.g., Ming Dynasty, Tang Dynasty)
- **Social Hierarchy**: Define official ranks, noble titles, social classes
- **Political System**: Examination system, promotion mechanics, court politics
- **Economic System**: Taxation, trade, resource management
- **Military System**: Army command, border defense, warfare

### 3. Event System Design
Create dynamic events:
- **Random Events**: Natural disasters, political upheavals, personal opportunities
- **Triggered Events**: Based on player attributes, relationships, or choices
- **Chain Events**: Multi-stage storylines with branching consequences
- **Historical Events**: Real historical incidents adapted for gameplay

### 4. Decision Mechanics
- **Choice Consequences**: Each decision affects multiple attributes
- **Short-term vs Long-term**: Immediate benefits vs future risks
- **Moral Dilemmas**: Ethical choices with political implications
- **Faction Dynamics**: Decisions impact standing with different groups

## Game Design Patterns

### Starting Scenarios
1. **Rising Star**: Young scholar preparing for imperial examinations
2. **Local Official**: Newly appointed magistrate in a remote province
3. **Court Intrigue**: Low-ranking official navigating palace politics
4. **Crisis Manager**: Official facing immediate historical crisis

### Core Gameplay Loop
```
Turn/Day Cycle:
1. Review current situation and stats
2. Make decisions (handle affairs, build relationships, manage resources)
3. Experience events (random or triggered)
4. See consequences and attribute changes
5. Advance time and face new challenges
```

### Progression Systems
- **Career Advancement**: Rank promotions, new appointments
- **Wealth Accumulation**: Land, businesses, treasures
- **Family Development**: Marriage, heirs, family reputation
- **Political Power**: Faction building, influence networks

## Historical Authenticity Guidelines

### Research Elements
- **Official Titles**: Use historically accurate government positions
- **Geography**: Real provinces, cities, and regions
- **Timeline**: Align events with actual historical periods
- **Culture**: Period-appropriate customs, etiquette, beliefs
- **Language**: Appropriate terminology and formal address

### Balance Historical Accuracy vs Fun
- Simplify complex systems for playability
- Highlight dramatic historical moments
- Allow alternative historical outcomes
- Maintain period atmosphere while ensuring engagement

## Technical Implementation

### Data Structures
```javascript
{
  character: {
    name: string,
    age: number,
    attributes: {
      political: { influence, prestige, rank },
      personal: { health, wealth, family },
      skills: { governance, military, diplomacy }
    },
    relationships: Map<string, number>,
    inventory: [],
    history: []
  },
  game_state: {
    turn: number,
    era: string,
    events: [],
    factions: Map<string, Faction>
  }
}
```

### Event Template
```javascript
{
  id: string,
  title: string,
  description: string,
  conditions: {
    attributes: {},
    relationships: {},
    flags: []
  },
  choices: [
    {
      text: string,
      effects: {
        attributes: {},
        relationships: {},
        flags: []
      },
      next_events: []
    }
  ]
}
```

## Content Creation Tips

### Writing Style
- Use period-appropriate language and tone
- Balance formal and accessible writing
- Include vivid descriptions of settings and characters
- Show consequences through narrative, not just numbers

### Event Design Principles
1. **Meaningful Choices**: Each option should have clear trade-offs
2. **Multiple Impacts**: Decisions affect 2-3 different aspects
3. **Narrative Integration**: Events should feel part of larger story
4. **Replayability**: Different paths lead to different experiences

### Balancing Guidelines
- **Difficulty Curve**: Start easier, increase complexity
- **Resource Scarcity**: Create tension through limited options
- **Recovery Mechanics**: Allow players to recover from setbacks
- **Multiple Paths to Success**: Different playstyles should be viable

## Example Game Concepts

### 1. Imperial Examination Simulator
- Focus on scholarly pursuits and examination success
- Navigate academic politics and intellectual factions
- Balance study with family obligations and health

### 2. County Magistrate Chronicles
- Manage local governance and justice
- Handle taxation, public works, and crime
- Balance local needs with central government demands

### 3. Court Official's Journey
- Navigate complex palace politics
- Build faction alliances and rivalries
- Survive regime changes and political purges

### 4. Merchant-Official Hybrid
- Balance commercial success with political career
- Manage business networks and official duties
- Navigate conflicts between profit and propriety

## Implementation Checklist

When creating a historical text game:
- [ ] Define core theme and historical period
- [ ] Design character attribute system
- [ ] Create starting scenarios
- [ ] Develop event database (minimum 50 events)
- [ ] Implement decision consequence system
- [ ] Add progression mechanics
- [ ] Include historical authenticity elements
- [ ] Balance difficulty and pacing
- [ ] Test multiple playthrough paths
- [ ] Add save/load functionality

## Best Practices

1. **Start Small**: Begin with a focused scope, expand later
2. **Iterate**: Test and refine based on playtest feedback
3. **Document**: Keep clear records of game mechanics and events
4. **Modular Design**: Create reusable event and decision templates
5. **Player Agency**: Ensure meaningful choices throughout
6. **Narrative Flow**: Maintain engaging story despite strategic elements
7. **Accessibility**: Make historical concepts understandable to modern players

## Common Pitfalls to Avoid

- Overwhelming players with too many attributes
- Making choices too obvious (good vs bad)
- Ignoring historical context for gameplay convenience
- Creating dead-end scenarios without recovery options
- Neglecting character development and story
- Making the game too easy or too punishing
- Forgetting to add variety in events and scenarios
