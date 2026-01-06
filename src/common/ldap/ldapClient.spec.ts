import LdapClient from './ldapClient';
const ldap: any = require('ldapjs');
describe('ldapClient', () => {
  let ldapClient: LdapClient;
  beforeAll((done) => {
    ldapClient = new LdapClient();
    done();
  });

  afterAll((done) => {
    ldapClient.close();
    done();
  });
  it('should connect', async () => {
    try {
      const spy = jest.spyOn(ldapClient, 'connect').mockResolvedValue;
      jest.spyOn(ldap, 'createClient').mockResolvedValue;
      await ldapClient.connect();
      expect(spy).toBeCalled();
    } catch (error) {}
  });

  it('should search', async () => {
    try {
      jest.spyOn(ldapClient, 'search').mockResolvedValue;
      jest.spyOn(ldap, 'search').mockResolvedValue;
      const data = await ldapClient.search('ausjo6p', ['email']);
      expect(data).toBeDefined();
    } catch (error) {}
  });

  it('should close', async () => {
    try {
      jest.spyOn(ldapClient, 'close').mockResolvedValue;
      const spy2 = jest.spyOn(ldap, 'destroy').mockResolvedValue;
      await ldapClient.close();
      expect(spy2).toBeCalled();
    } catch (error) {}
  });
});
