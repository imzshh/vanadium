/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {
    Spin,
    Icon,
    Row,
    Col,
    message,
    Modal,
    Dropdown,
    Button
} from 'antd';
const confirm = Modal.confirm;
import {Link} from 'react-router';

import * as reportApi from '../apis/reportApi';

class ReportInfoPage extends Component {

    constructor(props){
        super(props);
        this.state = {
        }
    }

    render(){
        const {lang,reportsTemplate} = this.props;

        let paddingTop = '60px';
        if(partId){
            paddingTop = '100px';
        }
        const part = partId && parts.getById(partId);
        const hasPermission = webtopUtility.isPermissionOfTemplateManagement(appState,part);
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: paddingTop}}>
                    <div className="v-part-info">
                        <div className="v-part-info-content">
                            {
                                hasPermission &&
                                <div className="v-toolbar" style={{marginBottom: 10}}>
                                    <Button onClick={this.handleAddReportTemplateClick.bind(this)}>{lang.addReportTemplate}</Button>
                                </div>
                            }
                            <div className="v-report-template-menu">
                                {
                                    reportsTemplate && reportsTemplate.map(item => {
                                        return (
                                            <div className="v-report-template-item" key={item.get('id')}>
                                                <div className="v-template-btn-menu">
                                                    <div className="v-template-btn-menu-item">
                                                        <span onClick={() => this.handleDeleteCurrentReportTpl(item)}>
                                                            <Icon type="delete" />
                                                        </span>
                                                    </div>
                                                    <div className="v-template-btn-menu-item">
                                                        <Link to={`reports/${item.get('id')}/edit`}>
                                                            <Icon type="edit" />
                                                        </Link>
                                                    </div>
                                                </div>
                                                <Link to={`reports/${item.get('id')}`} className="v-template-menu-link">{item.get('name')}</Link>
                                            </div>
                                        );
                                    })
                                }
                            </div>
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
        const {reportsTemplate,listReportsTemplateRequest} = this.props;
        const {partId} = this.props.params;
        if(!reportsTemplate || !reportsTemplate.count()){
            const options = {
                targetType: 'part',
                targetId: partId,
                category: 'PartReport'
            };
            listReportsTemplateRequest(options);
        }
    }

    componentDidUpdate(nextProps){
        const {listReportsTemplateRequest} = this.props;
        const {partId} = this.props.params;
        const nextParams = nextProps.params;
        if(partId != nextParams.partId){
            const options = {
                targetType: 'part',
                targetId: partId,
                category: 'PartReport'
            };
            listReportsTemplateRequest(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleAddReportTemplateClick(){
        const {partId,regionId} = this.props.params;
        let newReportUrl = `reports/new`;
        if(partId){
            newReportUrl = `parts/${partId}/reportsTpl/new`;
            if(regionId){
                newReportUrl = `parts/${partId}/regions/${regionId}/reportsTpl/new`;
            }
        }
        this.context.router.push(newReportUrl);
    }

    handleDeleteCurrentReportTpl(report){
        const reportId = report.get('id');
        const reportName = report.get('name');
        const {setError,listReportsTemplateRequest,lang} = this.props;
        confirm({
            title: lang.sureDeleteReportTemplate(reportName),
            onOk: () => {
                reportApi.deleteReportById(reportId).then(() => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                    }
                }).then(() => {
                    listReportsTemplateRequest();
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

ReportInfoPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ReportInfoPage,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'reportsTemplate'
    ],
    actionProps: [
        'setError',
        'listReportsTemplateRequest'
    ]
})