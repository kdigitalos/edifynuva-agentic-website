export const DISCLOSURE_VERSION='website-channel-preferences-20261008-v1';
export function parseCommunicationPreferences(value,{email,phone,contactRequested}) {
 if(value===undefined)return null; // Legacy response requests grant no nurture permission.
 if(!value||typeof value!=='object'||Array.isArray(value)||value.version!==1||Object.keys(value).some(k=>!['version','responseChannels','marketing'].includes(k)))throw Error('Invalid channel preferences.');
 if(!Array.isArray(value.responseChannels)||value.responseChannels.length<1||value.responseChannels.length>4||new Set(value.responseChannels).size!==value.responseChannels.length||value.responseChannels.some(c=>!['web','calls','email','whatsapp'].includes(c)))throw Error('Choose a valid response channel.');
 const m=value.marketing;
 if(!m||typeof m!=='object'||Array.isArray(m)||Object.keys(m).some(k=>!['email','whatsapp'].includes(k))||typeof m.email!=='boolean'||typeof m.whatsapp!=='boolean')throw Error('Choose automated update permissions explicitly.');
 if(!contactRequested||(m.email||value.responseChannels.includes('email'))&&!email||(m.whatsapp||value.responseChannels.includes('whatsapp')||value.responseChannels.includes('calls'))&&!phone)throw Error('Provide contact details for your selected channels and confirm the response request.');
 return {version:1,responseChannels:[...value.responseChannels],marketing:{email:m.email,whatsapp:m.whatsapp},disclosureVersion:DISCLOSURE_VERSION};
}
