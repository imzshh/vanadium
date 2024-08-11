/**
 * Created by benyue.liu on 2017/7/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';

class DimensionInfoOfFMControl extends Component {
    render() {
        const { dataSource } = this.props;
        const { name, data } = dataSource || {};
        return (
            <div className="v-dimension-fm-info-container">
                <div className="v-dimension-fm-info-title">{name}</div>
                <ul className="v-dimension-fm-info-list">
                    {data &&
                        data.map((item) => {
                            return (
                                <li>
                                    <div>{item.code}</div>
                                    <div>{item.description}</div>
                                </li>
                            );
                        })}
                </ul>
            </div>
        );
    }
}

export default reduxUtility.connectComponent({
    component: DimensionInfoOfFMControl,
    stateProps: ['lang'],
    actionProps: [],
});
