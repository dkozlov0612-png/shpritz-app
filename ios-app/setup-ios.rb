# Настройка проекта Xcode после `npx cap add ios`: iPhone, портрет, разрешения, языки, приватность
require 'xcodeproj'
dir='ios/App/App'
pl="#{dir}/Info.plist";i=Xcodeproj::Plist.read_from_path(pl)
i['CFBundleDisplayName']='Shpritz';i['ITSAppUsesNonExemptEncryption']=false
i['UISupportedInterfaceOrientations']=['UIInterfaceOrientationPortrait'];i.delete('UISupportedInterfaceOrientations~ipad')
i['CFBundleDevelopmentRegion']='ru';i['CFBundleLocalizations']=%w[ru lv en]
i['NSPhotoLibraryAddUsageDescription']='Чтобы сохранить картинку вашего заказа в Фото.'
i['NSPhotoLibraryUsageDescription']='Чтобы сохранить картинку вашего заказа в Фото.'
i['UIUserInterfaceStyle']='Light'
Xcodeproj::Plist.write_to_path(i,pl)
{'lv'=>'Lai saglabātu jūsu pasūtījuma attēlu Fotoattēlos.','en'=>'To save your order image to Photos.','ru'=>'Чтобы сохранить картинку вашего заказа в Фото.'}.each{|l,t| Dir.mkdir("#{dir}/#{l}.lproj") unless Dir.exist?("#{dir}/#{l}.lproj");File.write("#{dir}/#{l}.lproj/InfoPlist.strings",%w[NSPhotoLibraryAddUsageDescription NSPhotoLibraryUsageDescription].map{|k| "\"#{k}\" = \"#{t}\";"}.join("\n"))}
own=->(t,linked){{'NSPrivacyCollectedDataType'=>t,'NSPrivacyCollectedDataTypeLinked'=>linked,'NSPrivacyCollectedDataTypeTracking'=>false,'NSPrivacyCollectedDataTypePurposes'=>['NSPrivacyCollectedDataTypePurposeAppFunctionality']}}
Xcodeproj::Plist.write_to_path({'NSPrivacyTracking'=>false,'NSPrivacyTrackingDomains'=>[],'NSPrivacyAccessedAPITypes'=>[{'NSPrivacyAccessedAPIType'=>'NSPrivacyAccessedAPICategoryUserDefaults','NSPrivacyAccessedAPITypeReasons'=>['CA92.1']},{'NSPrivacyAccessedAPIType'=>'NSPrivacyAccessedAPICategoryFileTimestamp','NSPrivacyAccessedAPITypeReasons'=>['C617.1']}],
 'NSPrivacyCollectedDataTypes'=>[own.('NSPrivacyCollectedDataTypeEmailAddress',true),own.('NSPrivacyCollectedDataTypeName',true),own.('NSPrivacyCollectedDataTypePhoneNumber',true),own.('NSPrivacyCollectedDataTypeOtherUserContactInfo',true),own.('NSPrivacyCollectedDataTypeUserID',true),own.('NSPrivacyCollectedDataTypeOtherUserContent',true),own.('NSPrivacyCollectedDataTypeProductInteraction',false)]},"#{dir}/PrivacyInfo.xcprivacy")
pr=Xcodeproj::Project.open('ios/App/App.xcodeproj');t=pr.targets.find{|x| x.name=='App'};g=pr.main_group['App']
t.resources_build_phase.add_file_reference(g.new_file('PrivacyInfo.xcprivacy')) unless g.files.any?{|f| f.path=='PrivacyInfo.xcprivacy'}
v=g.new_variant_group('InfoPlist.strings');%w[ru lv en].each{|l| f=v.new_file("#{l}.lproj/InfoPlist.strings");f.name=l};t.resources_build_phase.add_file_reference(v)
pr.root_object.known_regions=(pr.root_object.known_regions+%w[ru lv en]).uniq
t.build_configurations.each{|c| s=c.build_settings;s['TARGETED_DEVICE_FAMILY']='1';s['MARKETING_VERSION']='1.0.0';s['CURRENT_PROJECT_VERSION']=ENV['BUILD_NO']||'1'}
pr.save;puts 'Проект iPhone настроен'
