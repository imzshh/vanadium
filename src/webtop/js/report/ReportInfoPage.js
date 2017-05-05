/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Spin,Icon,Row,Col,message,Modal,Dropdown,Button} from 'antd';
const confirm = Modal.confirm;

import Grid from '../components/Grid';

class ReportInfoPage extends Component {

    render(){
        const {lang,reportsTemplate} = this.props;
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

    handleAddReportTemplateClick(){
        this.context.router.push('/reports/new');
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