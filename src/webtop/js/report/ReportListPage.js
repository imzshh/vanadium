/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import FontAwesome from 'FontAwesome';
import LoadingControl from 'LoadingControl';
import ArchivedReportListModal from './ArchivedReportListModal';
import ArchiveStrategySettingModal from './ArchiveStrategySettingModal';
import {
    Tooltip,
    message,
    Modal,
    Button,
    Form
} from 'antd';
const confirm = Modal.confirm;

import * as reportApi from '../apis/reportApi';

class ReportListPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingArchiveTypeModal: false,
            archivedReportListModal: false,
            currentArchiveStrategy: null,
            reportId: null,
            isReportsLoading: false,
            ArchiveStrategySettingModal: Form.create()(ArchiveStrategySettingModal)
        }
    }

    render(){
        const {lang, reportTemplates, appState,parts} = this.props;
        const {partId, regionId} = this.props.params;
        const {settingArchiveTypeModal, archivedReportListModal, reportId, currentArchiveStrategy, isReportsLoading, ArchiveStrategySettingModal} = this.state;

        let paddingTop = '60px';
        if(partId){
            paddingTop = '100px';
        }

        const part = partId && parts.getById(partId);
        const hasTemplateManagementPermission = part && webtopUtility.hasPermissionOfTemplateManagement(appState,part);

        if(isReportsLoading){
            return (
                <div className="v-app-wrap">
                    <div className="v-main-container"  style={{paddingTop: paddingTop}}>
                        <div className="v-part-info">
                            <div className="v-part-info-content">
                                {
                                    hasTemplateManagementPermission &&
                                    <div className="v-toolbar" style={{marginBottom: 10}}>
                                        <Button onClick={this.handleAddReportTemplateClick.bind(this)}>{lang.addReport}</Button>
                                    </div>
                                }
                                <LoadingControl isLoading={isReportsLoading} style={{marginTop: 50}}/>
                            </div>
                        </div>
                    </div>
                </div>
            )
        }

        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: paddingTop}}>
                    <div className="v-part-info">
                        <div className="v-part-info-content">
                            {
                                hasTemplateManagementPermission &&
                                <div className="v-toolbar" style={{marginBottom: 10}}>
                                    <Button onClick={this.handleAddReportTemplateClick.bind(this)}>{lang.addReport}</Button>
                                </div>
                            }
                            <div className="v-report-template-menu">
                                {
                                    reportTemplates && reportTemplates.map(item => {
                                        let editReportUrl = `reports/${item.get('id')}/edit`;
                                        let viewReportUrl = `reports/${item.get('id')}`;
                                        if(partId){
                                            editReportUrl = `parts/${partId}/reports/${item.get('id')}/edit`;
                                            viewReportUrl = `parts/${partId}/reports/${item.get('id')}`;
                                            if(regionId){
                                                editReportUrl = `parts/${partId}/regions/${regionId}/reports/${item.get('id')}/edit`;
                                                viewReportUrl = `parts/${partId}/regions/${regionId}/reports/${item.get('id')}`;
                                            }
                                        }
                                        return (
                                            <div className="v-report-template-item" key={item.get('id')}>
                                                <div className="v-template-btn-menu">
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.deleteReport}>
                                                            <span onClick={() => this.handleDeleteCurrentReportTpl(item)}>
                                                                <FontAwesome type="trash-o" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.editReport}>
                                                            <Link to={editReportUrl}>
                                                                <FontAwesome type="edit" />
                                                            </Link>
                                                        </Tooltip>
                                                    </div>
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.setArchivesStrategy}>
                                                            <span onClick={() => this.handleSettingCurrentReportTplArchiveType(item)}>
                                                                <FontAwesome type="cog" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                    <div className="v-template-btn-menu-item">
                                                        <Tooltip placement="top" title={lang.archivedReport}>
                                                            <span onClick={() => this.handleViewCurrentReportTplArchiveType(item)}>
                                                                <FontAwesome type="history" />
                                                            </span>
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                                <Link to={viewReportUrl} className="v-template-menu-link">{item.get('name')}</Link>
                                            </div>
                                        );
                                    })
                                }
                            </div>
                            <ArchivedReportListModal visible={archivedReportListModal} reportId={reportId} router={this.context.router}
                                                     onCancel={this.handleCancelArchivedReportListModal.bind(this)}/>
                            <ArchiveStrategySettingModal visible={settingArchiveTypeModal} data={currentArchiveStrategy} onSure={this.handleSureArchiveType.bind(this)}
                                                         onCancel={this.handleCancelSettingArchiveType.bind(this)}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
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

    handleAddReportTemplateClick(){
        const {partId,regionId} = this.props.params;
        let newReportUrl = `reports/new`;
        if(partId){
            newReportUrl = `parts/${partId}/reports/new`;
            if(regionId){
                newReportUrl = `parts/${partId}/regions/${regionId}/reports/new`;
            }
        }
        this.context.router.push(newReportUrl);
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
                message.success(lang.setUpFailed);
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
        'reportTemplates'
    ],
    actionProps: [
        'setError',
        'listReportTemplatesRequest'
    ]
})