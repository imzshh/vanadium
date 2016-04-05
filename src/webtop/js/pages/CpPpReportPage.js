/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
class CpPpReportPage extends Component {
    render() {
        return (
            <div >
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2']}>
                            <Panel header='报表时间类型' key='1'>

                            </Panel>
                            <Panel header='时间和显示方式' key='2'>

                            </Panel>
                            <Panel header='参数选择' key='3'>

                            </Panel>
                            <Panel header='方向选择' key='4'>

                            </Panel>

                        </Collapse>
                    </Col>
                    <Col span="18">

                    </Col>
                </Row>
            </div>
        )
    }
}

CpPpReportPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CpPpReportPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'regionFeatures',
        'lang',
        'tendencyMetrics',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'listRegionFeaturesRequest',
        'listTendencyMetricsReqeuest',
    ]
});