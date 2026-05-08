const config = require('../config')

class SmsProvider {
  async send(phone, code) {
    throw new Error('send() must be implemented by subclass')
  }
}

class AliyunSmsProvider extends SmsProvider {
  constructor() {
    super()
    this.accessKeyId = config.sms.accessKeyId
    this.accessKeySecret = config.sms.accessKeySecret
    this.signName = config.sms.signName
    this.templateCode = config.sms.templateCode
  }

  async send(phone, code) {
    if (!this.accessKeyId || !this.accessKeySecret) {
      console.log(`[DEV MODE] SMS to ${phone}: code=${code}`)
      return { success: true, dev: true }
    }

    // Production: call Aliyun SMS API
    // This is a simplified placeholder — real implementation uses @alicloud/dysmsapi20170525
    const Core = require('@alicloud/pop-core')
    const client = new Core({
      accessKeyId: this.accessKeyId,
      accessKeySecret: this.accessKeySecret,
      endpoint: 'https://dysmsapi.aliyuncs.com',
      apiVersion: '2017-05-25'
    })

    const result = await client.request('SendSms', {
      PhoneNumbers: phone,
      SignName: this.signName,
      TemplateCode: this.templateCode,
      TemplateParam: JSON.stringify({ code })
    }, { method: 'POST' })

    if (result.Code !== 'OK') {
      throw new Error(`SMS send failed: ${result.Message}`)
    }

    return { success: true }
  }
}

function createSmsProvider() {
  switch (config.sms.provider) {
    case 'aliyun':
    default:
      return new AliyunSmsProvider()
  }
}

module.exports = { SmsProvider, AliyunSmsProvider, createSmsProvider }
