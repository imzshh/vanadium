/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Spin,Icon,message,Modal,Dropdown,Button} from 'antd';
const confirm = Modal.confirm;
import {Link} from 'react-router';

import * as reportApi from '../apis/reportApi';

class ReportInfoPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        }
    }

    render(){
        const {lang,reportsTemplate} = this.props;
        const {modalVisible} = this.state;
        const reportTplMenu = [];
        reportsTemplate && reportsTemplate.forEach(item => {
            reportTplMenu.push(<div className="v-report-template-item" key={item.get('id')}>
                <div className="v-template-btn-menu">
                    <div className="v-template-btn-menu-item">
                        <span onClick={() => this.handleDeleteCurrentReportTpl(item)}>
                            <Icon type="delete"/>
                        </span>
                    </div>
                    <div className="v-template-btn-menu-item">
                        <Link to={`reports/${item.get('id')}/edit`}>
                            <Icon type="edit"/>
                        </Link>
                    </div>
                </div>
                <Link to={`reports/${item.get('id')}`} className="v-template-menu-link">{item.get('name')}</Link>
            </div>);
        });
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: '60px'}}>
                    <div className="v-part-info">
                        <div className="v-part-info-content">
                            <div className="v-toolbar" style={{marginBottom: 10}}>
                                <Button onClick={this.handleAddReportTemplateClick.bind(this)}>{lang.addReportTemplate}</Button>
                                <Modal visible={modalVisible} footer={false} closable={false} onCancel={this.handleCloseModal.bind(this)}>
                                    <Link to={'/reports/edit'} className="v-modal-link">{lang.cacheTemplate}</Link>
                                    <Link to={'/reports/new'} className="v-modal-link">{lang.newTemplate}</Link>
                                </Modal>
                            </div>
                            <div className="v-report-template-menu">
                                {reportTplMenu}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {reportsTemplate,listReportsTemplateRequest} = this.props;
        if(!reportsTemplate || !reportsTemplate.count()){
            listReportsTemplateRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleCloseModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleAddReportTemplateClick(){
        this.setState({
            modalVisible: true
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
        'reportsTemplate'
    ],
    actionProps: [
        'setError',
        'listReportsTemplateRequest'
    ]
})