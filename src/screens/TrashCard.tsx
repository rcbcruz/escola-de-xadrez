// Área dos pais: os perfis apagados há pouco, para trazer de volta ou apagar de vez.
import React, { useState } from 'react';
import { View } from 'react-native';
import { daysLeft } from '../kids/keep';
import { totalStars, useKids } from '../kids/profiles';
import { Btn, Card, Row, Section, T } from '../ui';

export default function TrashCard() {
  const { trash, untrash, purge } = useKids();
  const [sure, setSure] = useState<string | null>(null);
  if (!trash.length) return null;
  return (
    <Section title="Perfis apagados">
      <Card style={{ gap: 14 }}>
        {trash.map(t => {
          const { id, name } = t.kid; const n = daysLeft(t, Date.now()); const on = sure === id;
          return (
            <View key={id} style={{ gap: 8 }}>
              <T v="strong">{name}</T>
              <T v="small" muted>{totalStars(t.kid)} estrelas. {n ? `Sai de vez em ${n} ${n === 1 ? 'dia' : 'dias'}.` : 'Sai de vez na próxima vez que o app abrir.'}</T>
              <Row gap={8} style={{ flexWrap: 'wrap' }}>
                <Btn small title={`Trazer ${name} de volta`} onPress={() => { setSure(null); untrash(id); }} />
                <Btn small kind={on ? 'danger' : 'ghost'} title={on ? 'Toque de novo: não dá para desfazer' : 'Apagar de vez'} onPress={() => (on ? purge(id) : setSure(id))} />
              </Row>
            </View>
          );
        })}
      </Card>
    </Section>
  );
}
