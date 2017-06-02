/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Spin,Icon,message,Modal,Dropdown,Button} from 'antd';
import {Link} from 'react-router';

import Grid from '../components/Grid';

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
        const reports = [];
        reportsTemplate && reportsTemplate.forEach(item => {
            reports.push({
                id: item.get('id'),
                name: item.get('name'),
                url: `reports/${item.get('id')}`
            });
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
                            <Grid data={reports} span={6} gutter={16} isLink={true}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        const {reportsTemplate,listReportsTemplateRequest} = this.props;
        if(!reportsTemplate || !reportsTemplate.count()){
            listReportsTemplateRequest();
        }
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