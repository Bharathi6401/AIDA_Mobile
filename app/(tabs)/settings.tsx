import { StyleSheet, Text, View } from 'react-native'
import React from 'react'

const settings = () => {
  return (
    <View>
      <Text style={styles.header}>settings</Text>
    </View>
  )
}

export default settings

const styles = StyleSheet.create({
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop:50,},

})