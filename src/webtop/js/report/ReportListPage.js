/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {
    Tooltip,
    message,
    Modal,
    Button,
    Radio
} from 'antd';
const confirm = Modal.confirm;
const RadioGroup = Radio.Group;
import {Link} from 'react-router';
import FontAwesome from 'FontAwesome';
import ArchivedReportListModal from './ArchivedReportListModal';

import * as reportApi from '../apis/reportApi';

class ReportListPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingArchiveTypeModal: false,
            archivedReportListModal: false
        }
    }

    render(){
        const {lang,reportTemplates,appState,parts} = this.props;
        const {partId,regionId} = this.props.params;
        const {settingArchiveTypeModal,archiveType,archivedReportListModal} = this.state;

        let paddingTop = '60px';
        if(partId){
            paddingTop = '100px';
        }
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };

        const part = partId && parts.getById(partId);
        const hasTemplateManagementPermission = part && webtopUtility.hasPermissionOfTemplateManagement(appState,part);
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
                                                        <Tooltip placement="top" title={lang.viewReport}>
                                                            <span onClick={this.handleViewCurrentReportTplArchiveType.bind(this)}>
                                                                <FontAwesome type="eye" />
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
                            <ArchivedReportListModal visible={archivedReportListModal} onCancel={this.handleCancelArchivedReportListModal.bind(this)}/>
                            <Modal visible={settingArchiveTypeModal} title={lang.archivesStrategy} onOk={this.handleSureArchiveType.bind(this)}
                                   onCancel={this.handleCancelSettingArchiveType.bind(this)}>
                                <div className="v-archives-strategy-setting">
                                    <RadioGroup onChange={this.handleListenArchiveTypeChange.bind(this)} value={archiveType}>
                                        <Radio style={radioStyle} value={1}>Option A</Radio>
                                        <Radio style={radioStyle} value={2}>Option B</Radio>
                                    </RadioGroup>
                                </div>
                            </Modal>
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
        const {listReportTemplatesRequest} = this.props;
        const {partId} = this.props.params;
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'PartReport'
        };
        listReportTemplatesRequest(options);
    }

    componentDidUpdate(nextProps){
        const {listReportTemplatesRequest} = this.props;
        const {partId} = this.props.params;
        const nextParams = nextProps.params;
        if(partId != nextParams.partId){
            const options = {
                targetType: 'part',
                targetId: partId,
                category: 'PartReport'
            };
            listReportTemplatesRequest(options);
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

    handleViewCurrentReportTplArchiveType(){
        this.setState({
            archivedReportListModal: true
        });
    }

    handleCancelArchivedReportListModal(){
        this.setState({
            archivedReportListModal: false
        });
    }

    handleListenArchiveTypeChange(e){
        this.setState({
            archiveType: e.target.value
        });
    }

    handleCancelSettingArchiveType(){
        this.setState({
            settingArchiveTypeModal: false
        });
    }

    handleSureArchiveType(){
        this.setState({
            settingArchiveTypeModal: false
        });
    }

    handleSettingCurrentReportTplArchiveType(){
        this.setState({
            settingArchiveTypeModal: true
        });
    }

    handleDeleteCurrentReportTpl(report){
        const reportId = report.get('id');
        const reportName = report.get('name');
        const {setError,listReportTemplatesRequest,lang} = this.props;
        confirm({
            title: lang.sureDeleteReportTemplate(reportName),
            onOk: () => {
                reportApi.deleteReportById(reportId).then(() => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                    }
                }).then(() => {
                    const {partId} = this.props.params;
                    const options = {
                        targetType: 'part',
                        targetId: partId,
                        category: 'PartReport'
                    };
                    listReportTemplatesRequest(options);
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