/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';

class ImageControl extends Component {

    render() {
        const {params} = this.props;
        const {style,imageData = ''} = params || {};
        let defaultStyle = {
            width: 200,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            <img src={'data:image/jpg;base64,' + imageData} alt="" width={defaultStyle.width}
                 height={defaultStyle.height} className="v-report-image"/>
        </div>
    }

    handleSelectCurrentImageComponent(){
        const {onSet,params} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 200,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        onSet && onSet(defaultStyle);
    }
}

module.exports = ImageControl;