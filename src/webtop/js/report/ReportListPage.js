/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Link} from 'react-router';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import ArchivedReportListModal from './ArchivedReportListModal';
import ArchiveStrategySettingModal from './ArchiveStrategySettingModal';
import ImportReportTemplateModal from './ImportReportTemplateModal';
import FontAwesome from 'FontAwesome';
import LoadingControl from 'LoadingControl';
import { Tooltip, message, Modal, Button, Form } from 'antd';
const confirm = Modal.confirm;

import * as reportApi from '../apis/reportApi';

class ReportListPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingArchiveTypeModal: false,
            archivedReportListModal: false,
            importReportModal: false,
            currentArchiveStrategy: null,
            reportId: null,
            isReportsLoading: false,
            ArchiveStrategySettingModal: Form.create()(ArchiveStrategySettingModal)
        }
    }

    render(){
        const { lang, reportTemplates, appState, plants, parts } = this.props;
        const { partId, regionId } = this.props.params;
        const { settingArchiveTypeModal, archivedReportListModal, reportId, currentArchiveStrategy, isReportsLoading, 
                ArchiveStrategySettingModal, importReportModal } = this.state;

        const part = partId && parts.getById(partId);
        const canViewReport = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, "report", "view")
        if (!canViewReport) {
           return <div>No permission</div>
        }
        const hasTemplateManagementPermission = part && webtopUtility.hasPermissionOfTemplateManagement(appState, plants,part);

        return (
            <div className="v-scroll-container">
                <div className="v-part-report-list">
                    {
                        hasTemplateManagementPermission &&
                        <div className="v-toolbar" style={{marginBottom: 10}}>
                            <Button type="primary" onClick={this.handleAddReportTemplateClick.bind(this)}>{lang.addReport}</Button>
                            <Button onClick={this.handleImportReportTemplateClick.bind(this)}>{lang.importReport}</Button>
                        </div>
                    }
                    {
                        isReportsLoading ? <LoadingControl isLoading={isReportsLoading} style={{marginTop: 50}}/>
                        :
                        <div className="v-report-template-menu">
                            {
                                reportTemplates && reportTemplates.map(item => {
                                    const editReportUrl = `widgets/reports/${item.get('id')}/edit`;
                                    const viewReportUrl = `widgets/reports/${item.get('id')}`;
                                    return (
                                        <div className="v-report-template-item" key={item.get('id')}>
                                            <div className="v-template-btn-menu">
                                                {
                                                    webtopUtility.hasRightToPerformPlantAction(appState, plants, part, "report", "delete") ?
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.deleteReport}>
                                                            <span onClick={() => this.handleDeleteCurrentReportTpl(item)}>
                                                                <FontAwesome type="trash-o" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                    : null
                                                }
                                                {
                                                    webtopUtility.hasRightToPerformPlantAction(appState, plants, part, "report", "modify") &&
                                                    !item.get('checkoutById') || (appState.currentUser && appState.currentUser.id == item.get('checkoutById')) ?
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.editReport}>
                                                            <Link onClick={() => this.handleEditReportTemplateClick(item)} to={editReportUrl} target="_blank">
                                                                <FontAwesome type="edit" />
                                                            </Link>
                                                        </Tooltip>
                                                    </div>
                                                    : null
                                                }
                                                {
                                                    webtopUtility.hasRightToPerformPlantAction(appState, plants, part, "report", "setting") ?
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.setArchivesStrategy}>
                                                            <span onClick={() => this.handleSettingCurrentReportTplArchiveType(item)}>
                                                                <FontAwesome type="cog" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                    : null
                                                }
                                                {
                                                    webtopUtility.hasRightToPerformPlantAction(appState, plants, part, "reportArchive", "view") ?
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.archivedReport}>
                                                            <span onClick={() => this.handleViewCurrentReportTplArchiveType(item)}>
                                                                <FontAwesome type="history" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                    : null
                                                }
                                                <div className="v-template-btn-menu-item">
                                                    <Tooltip placement="top" title={lang.backupReport}>
                                                        <a href={`/export/report?reportId=${item.get('id')}`}>
                                                            <FontAwesome type="share-square-o" />
                                                        </a>
                                                    </Tooltip>
                                                </div>
                                                {
                                                    item.get('checkoutById') && (appState.currentUser && appState.currentUser.id == item.get('checkoutById')) ?
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.checkinReport}>
                                                            <span onClick={() => this.handleCheckinReportTemplateClick(item)}>
                                                                <FontAwesome type="check-circle-o" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                    : null
                                                }

                                            </div>
                                            <Link to={viewReportUrl} target="_blank" className="v-template-menu-link">{item.get('name')}</Link>
                                        </div>
                                    );
                                })
                            }
                        </div>
                    }
                    <ArchivedReportListModal visible={archivedReportListModal} reportId={reportId} router={this.context.router}
                                                params={this.props.params}
                                                onCancel={this.handleCancelArchivedReportListModal.bind(this)}/>
                    <ArchiveStrategySettingModal visible={settingArchiveTypeModal} data={currentArchiveStrategy} onSure={this.handleSureArchiveType.bind(this)}
                                                    onCancel={this.handleCancelSettingArchiveType.bind(this)}/>
                    <ImportReportTemplateModal visible={importReportModal} partId={partId} 
                                                onFinished={this.handleFinishedImportReport.bind(this)}
                                                onCancel={this.handleCancelImportReportModal.bind(this)}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        isLite && this.context.router.push('/liteInfo');
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getReportTemplates();
    }

    componentDidUpdate(nextProps){
        const {partId} = this.props.params;
        const nextParams = nextProps.params;
        if(partId != nextParams.partId){
            this.getReportTemplates();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleFinishedImportReport(){
        this.setState({
            importReportModal: false
        },() => {
            this.getReportTemplates();
        });
    }

    handleCancelImportReportModal(){
        this.setState({
            importReportModal: false
        });
    }

    handleAddReportTemplateClick(){
        const { isTree } = apiUtility.getParams() || {};
        const {partId} = this.props.params;
        let newReportUrl = `reports/new`;
        if(partId){
            newReportUrl = `parts/${partId}/reports/new`;
        }
        if(isTree == "true"){
            newReportUrl = `${newReportUrl}?isTree=true`;
        }
        this.context.router.push(newReportUrl);
    }

    handleImportReportTemplateClick(){
        this.setState({
            importReportModal: true
        });
    }

    setUrl(reportId){
        const url = `/widgets/reportArchive/${reportId}`;
        this.context.router.push(url);
    }

    handleViewCurrentReportTplArchiveType(item){
        this.setState({
            reportId: item.get('id'),
            archivedReportListModal: true
        });
    }

    handleCancelArchivedReportListModal(){
        this.setState({
            reportId: null,
            archivedReportListModal: false
        });
    }

    handleCancelSettingArchiveType(){
        this.setState({
            reportId: null,
            settingArchiveTypeModal: false,
            currentArchiveStrategy: null,
        });
    }

    handleSureArchiveType(archiveStrategy){
        this.updateReportArchiveStrategy(archiveStrategy);
    }

    handleCheckinReportTemplateClick(report) {
        reportApi.checkinReportById(report.get('id'))
            .then(() => {
                this.getReportTemplates();
            });
    }

    handleEditReportTemplateClick(report) {
        reportApi.checkoutReportById(report.get('id'))
            .then(() => {
                this.getReportTemplates();
            });
    }

    handleSettingCurrentReportTplArchiveType(item){
        const archiveStrategy = item.get('archiveStrategy');
        let currentArchiveStrategy = null;
        if(archiveStrategy){
            currentArchiveStrategy = {
                triggerMode: archiveStrategy.get('triggerMode'),
                period: archiveStrategy.get('period'),
                time: archiveStrategy.get('time'),
                monthDay: archiveStrategy.get('monthDay'),
                weekDay: archiveStrategy.get('weekDay'),
                enabled: archiveStrategy.get('enabled'),
                enablePublishingApproval: archiveStrategy.get('enablePublishingApproval')
            };
        } 
        this.setState({
            reportId: item.get('id'),
            currentArchiveStrategy: currentArchiveStrategy,
            ArchiveStrategySettingModal: Form.create()(ArchiveStrategySettingModal),
            settingArchiveTypeModal: true
        });
    }

    getReportTemplates(){
        const {listReportTemplatesRequest} = this.props;
        const {partId} = this.props.params;
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'PartReport'
        };
        partId && this.setState({
            isReportsLoading: true
        },() => {
            listReportTemplatesRequest(options,() => {
                if(this.isMountedFlag){
                    this.setState({
                        isReportsLoading: false
                    });
                }
            });
        });
    }

    handleDeleteCurrentReportTpl(report){
        const reportId = report.get('id');
        const reportName = report.get('name');
        const {setError,lang} = this.props;
        confirm({
            title: lang.sureDeleteReportTemplate(reportName),
            onOk: () => {
                reportApi.deleteReportById(reportId).then(() => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                    }
                }).then(() => {
                    this.getReportTemplates();
                }).catch(err => {
                    if(this.isMountedFlag){
                        setError(err);
                    }
                });
            },
            onCancel() {

            },
        });
    }

    updateReportArchiveStrategy(archiveStrategy){
        const {reportId} = this.state;
        const {setError,lang} = this.props;
        const option = {
            reportId: reportId,
            archiveStrategy: archiveStrategy
        };
        reportApi.updateReportArchiveStrategy(option).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    reportId: null,
                    currentArchiveStrategy: null,
                    settingArchiveTypeModal: false
                });
                message.success(lang.setUpSuccessfully);
            }
        }).then(() => {
            this.getReportTemplates();
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }
}

ReportListPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ReportListPage,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'plants',
        'reportTemplates'
    ],
    actionProps: [
        'setError',
        'listReportTemplatesRequest'
    ]
})