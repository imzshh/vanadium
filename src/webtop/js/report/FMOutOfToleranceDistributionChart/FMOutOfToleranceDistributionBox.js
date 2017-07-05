/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

class FMOutOfToleranceDistributionBox extends Component {

    render(){

        return (
            <div></div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});