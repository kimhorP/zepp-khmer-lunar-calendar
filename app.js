import { todayJdn } from './utils/khmer/lunar.js'

App({
  globalData: { cursorJdn: null },

  onCreate() {
    const optionsData = this._options && this._options.globalData
    const instanceData = this.globalData
    if (optionsData) optionsData.cursorJdn = todayJdn()
    if (instanceData && instanceData !== optionsData) {
      instanceData.cursorJdn = todayJdn()
    }
  },

  onDestroy() {}
})
