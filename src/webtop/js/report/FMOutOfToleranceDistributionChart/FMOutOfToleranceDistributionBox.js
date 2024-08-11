/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import DimensionInfoOfFMControl from './DimensionInfoOfFMControl';

class FMOutOfToleranceDistributionBox extends Component {
    render() {
        const { data } = this.props;
        const len = data.length;
        let boxWidth = '100%';
        if (len != null && len) {
            boxWidth = `${100 / len}%`;
        }
        return (
            <div className="v-report-chart">
                {data &&
                    data.map((item) => {
                        return (
                            <div className="v-dimension-fm-info-control" style={{ width: boxWidth }}>
                                <DimensionInfoOfFMControl dataSource={item} />
                            </div>
                        );
                    })}
            </div>
        );
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionBox,
    stateProps: ['lang'],
    actionProps: [],
});
