const ldap: any = require('ldapjs');
const config = require('config');

export default class LdapClient {
  client;
  async connect() {
    try {
      this.client = ldap.createClient({
        url: config.ldap.url,
      });
      this.client.on('error', (error) => {
        throw error;
      });

      await new Promise<void>((resolve, reject) => {
        this.client.bind(
          config.ldap.bindDN,
          config.ldap.bindCredentials,
          [],
          (err) => {
            if (err) {
              reject(err);
            } else {
              resolve();
            }
          },
        );
      });
    } catch (error) {
      console.log(error);
    }
  }

  async search(filter, attributes) {
    try {
      const options = {
        scope: 'sub',
        filter: filter,
        attributes: attributes,
      };
      const userDetails = await new Promise((resolve, reject) => {
        this.client.search(config.ldap.base, options, (err, res) => {
          res.on('searchRequest', (searchRequest) => {
            console.log('searchRequest: ', searchRequest.messageID);
          });
          res.on('searchEntry', (entry) => {
            console.log('entry: ' + JSON.stringify(entry.object));
            resolve(entry.object);
          });
          res.on('searchReference', (referral) => {
            console.log('referral: ' + referral.uris.join());
          });
          res.on('error', (err) => {
            console.error('error: ' + err.message);
            reject(err);
          });
          res.on('end', (result) => {
            console.log('status: ' + result.status);
            resolve(null);
          });
        });
      });
      this.client.destroy();
      return userDetails;
    } catch (error) {
      console.log(error);
    }
  }

  async close() {
    try {
      this.client.destroy();
    } catch (error) {
      console.log(error);
    }
  }
}
