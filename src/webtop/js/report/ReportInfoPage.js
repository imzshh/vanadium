/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Spin,Icon,Row,Col,message,Modal,Dropdown,Button} from 'antd';
const confirm = Modal.confirm;

import Grid from '../components/Grid';

class ReportInfoPage extends Component {

    render(){
        const {lang,reportsTemplate,params,appState,parts} = this.props;
        const {partId,regionId} = params || {};
        const reports = [];
        reportsTemplate && reportsTemplate.forEach(item => {
            let reportDetailsUrl = `reports/${item.get('id')}`;
            if(partId){
                reportDetailsUrl = `parts/${partId}/reportsTpl/${item.get('id')}`;
                if(regionId){
                    reportDetailsUrl = `parts/${partId}/regions/${regionId}/reportsTpl/${item.get('id')}`;
                }
            }
            reports.push({
                id: item.get('id'),
                name: item.get('name'),
                url: reportDetailsUrl
            });
        });
        let paddingTop = '60px';
        if(partId){
            paddingTop = '100px';
        }
        const part = partId && parts.getById(partId);
        const isPermission = webtopUtility.isPermissionOfTemplateManagement(appState,part);
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: paddingTop}}>
                    <div className="v-part-info">
                        <div className="v-part-info-content">
                            {
                                isPermission ? <div className="v-toolbar" style={{marginBottom: 10}}>
                                    <Button onClick={this.handleAddReportTemplateClick.bind(this)}>{lang.addReportTemplate}</Button>
                                </div> : ''
                            }
                            <Grid data={reports} span={6} gutter={16} isLink={true}/>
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