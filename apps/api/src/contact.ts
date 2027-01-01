import { AcademicTrackingPublicController, AcademicTrackingSpecialistController, AcademicTrackingManagerController } from './academic-tracking';
import { FeaturedArticlesController } from './featured-articles';
import { JitsiFileSharingController } from './jitsi-files';
import { AiAssistantController } from './ai-assistant';
import { SocialSync1795046400056, SocialSyncPublicController, SocialSyncManagerController } from './social-sync';
import { Webinars1795046400055, WebinarsGuest1795046400057, WebinarsPayment1795046400058, WebinarsPublicController, WebinarsManagerController } from './webinars';
import { ManagerTranslateController } from './auto-translate';
import { AssessmentBilingualEn1795046400054 } from './assessments-en-data';
import { TherapyProtocols1795046400051, ProtocolStaffGuard, TherapyProtocolsController } from './therapy-protocols';
import { AssessmentCatalogSeed1795046400050, BootstrapIconsCleanup1795046400053 } from './assessments-catalog-seed';
import {WordComplete1795046400048,Word100Percent1795046400049,MeetingLifecycleController,AcademyEnhancedStaffController,AcademyEnhancedClientController,AssessmentsClinicalController,CrmFollowupController,DepartmentRevenueController,ManagerClientsController} from './word-complete';
import {Exams1795046400026} from './exams';
import {AuditLogManagerController} from './audit-admin';
import {AuditTrailMiddleware} from './audit-log';
import {TuitionController,Tuition1795046400025,TuitionReviewsController,TuitionReviews1795046400027} from './tuition';
import {SpecialistController,ManagerController,SpecialistGuard} from './panels';
import {SiteSettingsController,SiteSettings1795046400031} from './site-settings';
import {FeedbackController,FeedbackQueueController,Feedback1795046400032} from './feedback';
import {ReceptionCashController,Cash1795046400033} from './cash';
import {ClinicalController,Clinical1795046400034,ClinicalCiphertextLimit1795046400047} from './clinical';
import {HistoryProtection1795046400035} from './history-protection';
import {AssignmentsController,Phase1Schema1795046400036,UnavailabilityController,WorkingHoursController} from './phase1';
import {EnvNotificationProvider,Phase1Worker} from './notifications';
import {Assessments1795046400037,AssessmentsController} from './assessments';
import {ChildAssessmentSeed1795046400038} from './child-assessment-seed';
import {AssessmentPayments1795046400039} from './assessment-payments';
import {AssessmentAdminController,AssessmentEnhancements1795046400052} from './assessment-admin';
import {AssessmentExportsController} from './assessment-exports';
import {CmsSchema1795046400040,CmsSeed1795046400041,CmsPublicController,CmsManagerController} from './cms';
import {SpecialistOnboarding1795046400042,SpecialistPublicController,SpecialistApplicationsManagerController,SpecialistOwnProfileController} from './specialist-onboarding';
import {ClientConsent1795046400043,ClientConsentsManagerController} from './client-consent';
import {SupportAcademy1795046400045,SupportStaffGuard,SupportClientController,SupportStaffController,AcademyLessonManagerController,AcademyLessonsPublicController,AcademyCertificatesManagerController,AcademyCertificatesPublicController,ClientAcademyCertificatesController} from './support-academy';
import {AcademyAssignments1795046400046,AcademyAssignmentsStaffController,AcademyAssignmentsClientController,AcademyTutorGuard} from './academy-assignments';
import {AcademyTestSeedController} from './test-seed';
import {FinanceAdvanced1795046400044,FinanceAuthorityGuard,FinanceClientOriginGuard,DiscountManagerController,ClientFinanceController,SessionPackagesPublicController,SessionPackagesManagerController,ClientPackagesManagerController,InstallmentsManagerController,SpecialistSettlementsManagerController,SpecialistOwnSettlementsController} from './finance-advanced';
import {ManagerGuard} from './panels';
import {JournalController,Journal1795046400029} from './journal';
import {Meeting1795046400030} from './meeting';
import {AcademyController,Cohorts1795046400024} from './cohorts';
import {AcademyHubPublicController,AcademyHubManagerController} from './academy-hub';
import {Library1795046400023} from './academy-library';
import {InquiryReplies1795046400022,Mismatch1795046400021} from './mismatch';
import {RefundReceipt1795046400020,RefundAuthority1795046400019,FinanceOutcome1795046400018,FinanceReview1795046400017} from './finance-review';
import {Decisions1795046400016,Cancellation1795046400015} from './cancellation';
import {Moves1795046400014} from './reschedule';
import {AttendanceController,Attendance1795046400013} from './attendance';
import {Payments1795046400012,GatewayController} from './payments';
import {BranchController,Branches1795046400011} from './branches';
import {ClientRecovery1795046400010} from './client-recovery';
import {Quotes1795046400009} from './quotes';
import {SlotFees1795046400008} from './slot-fees';
import {ClientController,ClientOriginGuard,Clients1795046400007} from './clients';
import {HoldsController,Holds1795046400006} from './holds';
import {AvailabilityController,Availability1795046400005} from './availability';
import { StaffMfa1795046400004 } from './mfa';
import { StaffController,Staff1795046400003,StaffRoles1795046400028 } from './staff';
import { ContactHistory1795046400002 } from './contact-history';
import { ReceptionController, ReceptionGuard, ReceptionSchema1795046400001 } from './reception';
import { Body, Controller, Module, Post, Inject, ServiceUnavailableException } from '@nestjs/common';
import { Equals, IsEmail, IsIn, MaxLength } from 'class-validator';
import { DataSource, MigrationInterface, QueryRunner } from 'typeorm';
import { randomUUID } from 'node:crypto';

class ContactSchema1795046400000 implements MigrationInterface {
  async up(q: QueryRunner) { await q.query(`CREATE TABLE contact_requests (
    id uuid PRIMARY KEY, email varchar(254) NOT NULL,
    topic text NOT NULL CHECK(topic IN ('counselling','academy','general')),
    locale text NOT NULL CHECK(locale IN ('fa','en')),
    created_at timestamptz NOT NULL DEFAULT now(), consent_version text NOT NULL)`); }
  async down(q: QueryRunner) { await q.query('DROP TABLE contact_requests'); }
}
class ContactInput {
  @IsEmail() @MaxLength(254) email!: string;
  @IsIn(['academy','counselling','general']) topic!: string;
  @IsIn(['fa','en']) locale!: string;
  @Equals(true) consent!: boolean;
}
@Controller('api/v1/contact-requests')
class ContactController {
  constructor(@Inject(DataSource) private db: DataSource, @Inject(EnvNotificationProvider) private notify: EnvNotificationProvider) {}
  @Post() async create(@Body() body: ContactInput) {
    const id=randomUUID(), email=body.email.trim().toLowerCase(), en=body.locale==='en';
    try { await this.db.query('INSERT INTO contact_requests(id,email,topic,locale,consent_version) VALUES($1,$2,$3,$4,$5)',[id,email,body.topic,body.locale,'contact-v1']); }
    catch { throw new ServiceUnavailableException('Could not save request'); }
    const topicsFa:Record<string,string>={general:'اطلاعات عمومی',counselling:'خدمات مشاوره',academy:'دوره‌های آکادمی'};
    const topicsEn:Record<string,string>={general:'General information',counselling:'Counselling services',academy:'Academy courses'};
    const adminEmail=process.env.ADMIN_NOTIFY_EMAIL||'info@saba-aramesh.ir';
    const pub=(process.env.PUBLIC_ORIGIN||'https://saba-aramesh.ir').replace(/\/+$/,'');
    void this.notify.sendEmail({
      to:email,
      template:'contact_request_receipt',
      data:{
        locale:en?'en':'fa',
        subject:en?'Contact request received — Aramesh Badsaba Institute':'ثبت درخواست تماس — مؤسسه آرامش بادصبا',
        title:en?'Your contact request has been received':'درخواست تماس شما با موفقیت ثبت شد',
        intro:en?'Thank you for contacting Aramesh Badsaba Institute. Our reception team has received your inquiry and will reply to this email address.':'با سپاس از ارتباط شما با مؤسسه آرامش بادصبا. درخواست شما در صف پذیرش ثبت شد و همکاران ما از طریق همین ایمیل پاسخگوی شما خواهند بود.',
        rows:en?[['Topic',topicsEn[body.topic]||body.topic],['Reference ID',id]]:[['موضوع درخواست',topicsFa[body.topic]||body.topic],['شناسه پیگیری',id]],
        note:en?'For urgent matters, you can also reach us at 09022770662.':'برای هماهنگی سریع‌تر می‌توانید با شماره 09022770662 تماس بگیرید.'
      }
    }).catch(()=>{});
    void this.notify.sendEmail({
      to:adminEmail,
      template:'contact_request_admin',
      data:{
        subject:`درخواست تماس جدید (${topicsFa[body.topic]||body.topic})`,
        title:'ثبت درخواست تماس جدید در سایت',
        intro:'یک درخواست جدید در فرم «تماس با ما» ثبت شده است:',
        rows:[['ایمیل مراجع',email],['موضوع',topicsFa[body.topic]||body.topic],['زبان',body.locale],['شناسه پیگیری',id]],
        ctaUrl:pub+'/reception/',
        ctaLabel:'مشاهده در پنل پذیرش'
      }
    }).catch(()=>{});
    return {reference:id};
  }
}
@Module({controllers:[AcademicTrackingPublicController,AcademicTrackingSpecialistController,AcademicTrackingManagerController,FeaturedArticlesController,AiAssistantController,SocialSyncPublicController,SocialSyncManagerController,WebinarsPublicController,WebinarsManagerController,JitsiFileSharingController,ManagerTranslateController,TherapyProtocolsController,ManagerClientsController,MeetingLifecycleController,AcademyEnhancedStaffController,AcademyEnhancedClientController,AssessmentsClinicalController,CrmFollowupController,DepartmentRevenueController,SupportClientController,SupportStaffController,AcademyLessonManagerController,AcademyLessonsPublicController,AcademyCertificatesManagerController,AcademyCertificatesPublicController,ClientAcademyCertificatesController,AcademyAssignmentsStaffController,AcademyAssignmentsClientController,...(process.env.NODE_ENV!=='production'&&process.env.RAHMANI_TEST_SEED==='1'?[AcademyTestSeedController]:[]),DiscountManagerController,ClientFinanceController,SessionPackagesPublicController,SessionPackagesManagerController,ClientPackagesManagerController,InstallmentsManagerController,SpecialistSettlementsManagerController,SpecialistOwnSettlementsController,ClientConsentsManagerController,AuditLogManagerController,SpecialistPublicController,SpecialistApplicationsManagerController,SpecialistOwnProfileController,CmsManagerController,CmsPublicController,AssessmentExportsController,AssessmentAdminController,AssessmentsController,AssignmentsController,UnavailabilityController,WorkingHoursController,ClinicalController,ReceptionCashController,FeedbackController,FeedbackQueueController,SiteSettingsController,JournalController,SpecialistController,ManagerController,TuitionReviewsController,TuitionController,AcademyController,AcademyHubPublicController,AcademyHubManagerController,ContactController,ReceptionController,StaffController,AvailabilityController,HoldsController,ClientController,BranchController,GatewayController,AttendanceController],providers:[AuditTrailMiddleware,ProtocolStaffGuard,AcademyTutorGuard,SupportStaffGuard,ManagerGuard,SpecialistGuard,FinanceAuthorityGuard,FinanceClientOriginGuard,ClientOriginGuard,ReceptionGuard,EnvNotificationProvider,{provide:Phase1Worker,useFactory:(db:DataSource,notify:EnvNotificationProvider)=>new Phase1Worker(db,notify),inject:[DataSource,EnvNotificationProvider]},{provide:DataSource,useFactory:async()=>{
  if(!process.env.PGPASSWORD) throw new Error('PGPASSWORD must be configured');
  return new DataSource({type:'postgres',host:process.env.PGHOST||'localhost',port:Number(process.env.PGPORT||5432),database:process.env.PGDATABASE||'rahmani',username:process.env.PGUSER||'rahmani',password:process.env.PGPASSWORD,synchronize:false,migrations:[ContactSchema1795046400000,ReceptionSchema1795046400001,ContactHistory1795046400002,Staff1795046400003,StaffMfa1795046400004,Availability1795046400005,Holds1795046400006,Clients1795046400007,SlotFees1795046400008,Quotes1795046400009,ClientRecovery1795046400010,Branches1795046400011,Payments1795046400012,Attendance1795046400013,Moves1795046400014,Cancellation1795046400015,Decisions1795046400016,FinanceReview1795046400017,FinanceOutcome1795046400018,RefundAuthority1795046400019,RefundReceipt1795046400020,Mismatch1795046400021,InquiryReplies1795046400022,Library1795046400023,Cohorts1795046400024,Tuition1795046400025,Exams1795046400026,TuitionReviews1795046400027,StaffRoles1795046400028,Journal1795046400029,Meeting1795046400030,SiteSettings1795046400031,Feedback1795046400032,Cash1795046400033,Clinical1795046400034,HistoryProtection1795046400035,Phase1Schema1795046400036,Assessments1795046400037,ChildAssessmentSeed1795046400038,AssessmentPayments1795046400039,CmsSchema1795046400040,CmsSeed1795046400041,SpecialistOnboarding1795046400042,ClientConsent1795046400043,FinanceAdvanced1795046400044,SupportAcademy1795046400045,AcademyAssignments1795046400046,ClinicalCiphertextLimit1795046400047,WordComplete1795046400048,Word100Percent1795046400049,AssessmentCatalogSeed1795046400050,TherapyProtocols1795046400051,AssessmentEnhancements1795046400052,BootstrapIconsCleanup1795046400053,AssessmentBilingualEn1795046400054,Webinars1795046400055,SocialSync1795046400056,WebinarsGuest1795046400057,WebinarsPayment1795046400058],migrationsRun:true,poolSize:Number(process.env.PG_POOL_SIZE||10),connectTimeoutMS:10000,extra:{max:Number(process.env.PG_POOL_SIZE||10),idleTimeoutMillis:30000,connectionTimeoutMillis:10000,keepAlive:true}}).initialize();}
},{provide:'RAHMANI_DATA_SOURCE',useFactory:(db:DataSource)=>db,inject:[DataSource]}],exports:['RAHMANI_DATA_SOURCE',AuditTrailMiddleware]}) export class ContactModule {}
