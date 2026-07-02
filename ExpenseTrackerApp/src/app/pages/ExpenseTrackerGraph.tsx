import { View } from 'react-native'
import React from 'react'
import CircularProgress from 'react-native-circular-progress-indicator'

const ExpenseTrackerGraph = ({ totalSpent, limit }: any) => {

  const percentage = limit > 0 ? (totalSpent / limit) * 100 : 0;

  return (
    <View style={{ marginLeft: 20 }}>
      <CircularProgress
        radius={90}
        value={percentage > 100 ? 100 : percentage}
        title="Spent"
        titleColor='#222'
        titleFontSize={16}
        valueSuffix="%"
        activeStrokeColor="#4F46E5"
        inActiveStrokeColor={'#E5E7EB'}
        duration={1500}
      />
    </View>
  )
}

export default ExpenseTrackerGraph